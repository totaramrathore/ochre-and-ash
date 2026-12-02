import { and, asc, desc, eq, like, or, sql } from "drizzle-orm";
import { randomInt } from "node:crypto";
import { db } from "../db/client.js";
import { cartItems, artworks, artists, orders, orderItems } from "../db/schema.js";
import { ok, created, noContent, ApiError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { newId, paginationMeta } from "../utils/helpers.js";
import { purchaseProblem } from "./cartController.js";

const SHIPPING_FEE = 0; // complimentary insured delivery; kept as a column for future use

// Allowed status moves. Anything else is rejected so an order can't, say, go
// from DELIVERED back to PENDING or be un-cancelled (which would double-sell).
const TRANSITIONS = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

function makeOrderNumber() {
  const d = new Date();
  const ymd = `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 5; i++) suffix += alphabet[randomInt(alphabet.length)];
  return `OA-${ymd}-${suffix}`;
}

async function loadOrder(orderId) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
  return { ...order, items };
}

// Runs inside a transaction: puts stock back and re-lists works that were
// flipped to SOLD by this order.
function restock(tx, items) {
  for (const it of items) {
    if (!it.artworkId) continue;
    tx.update(artworks)
      .set({
        stock: sql`${artworks.stock} + ${it.quantity}`,
        availability: sql`CASE WHEN ${artworks.availability} = 'SOLD' THEN 'AVAILABLE' ELSE ${artworks.availability} END`,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(artworks.id, it.artworkId))
      .run();
  }
}

// --------------------------------------------------------------------------
// Customer
// --------------------------------------------------------------------------

export const checkout = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const details = req.body;

  // better-sqlite3 transactions are synchronous: the stock check, the stock
  // decrement and the order insert commit together or not at all, and two
  // concurrent buyers of the last piece can't both succeed.
  const orderId = db.transaction((tx) => {
    const lines = tx
      .select({
        cartItemId: cartItems.id,
        quantity: cartItems.quantity,
        artworkId: artworks.id,
        title: artworks.title,
        slug: artworks.slug,
        price: artworks.price,
        stock: artworks.stock,
        availability: artworks.availability,
        isPublished: artworks.isPublished,
        artistName: artists.name,
      })
      .from(cartItems)
      .innerJoin(artworks, eq(cartItems.artworkId, artworks.id))
      .leftJoin(artists, eq(artworks.artistId, artists.id))
      .where(eq(cartItems.userId, userId))
      .all();

    if (lines.length === 0) throw ApiError.badRequest("Your cart is empty.");

    const problems = [];
    for (const l of lines) {
      const p = purchaseProblem(l, l.quantity);
      if (p) problems.push({ path: l.title, message: p });
    }
    if (problems.length) {
      throw new ApiError(409, "CART_UNAVAILABLE", "Some items in your cart are no longer available. Please review your cart.", problems);
    }

    // Price comes from the database, never from the request.
    const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
    const id = newId();

    let orderNumber = makeOrderNumber();
    while (tx.select({ id: orders.id }).from(orders).where(eq(orders.orderNumber, orderNumber)).get()) {
      orderNumber = makeOrderNumber();
    }

    tx.insert(orders)
      .values({
        id,
        orderNumber,
        userId,
        status: "PENDING",
        paymentMethod: "COD",
        customerName: details.customerName,
        customerEmail: details.customerEmail.toLowerCase(),
        customerPhone: details.customerPhone,
        shippingAddress: details.shippingAddress,
        shippingCity: details.shippingCity,
        shippingPostalCode: details.shippingPostalCode,
        shippingCountry: details.shippingCountry,
        notes: details.notes || null,
        subtotal,
        shippingFee: SHIPPING_FEE,
        total: subtotal + SHIPPING_FEE,
      })
      .run();

    for (const l of lines) {
      // Guarded decrement: succeeds only if enough stock is still there.
      const result = tx
        .update(artworks)
        .set({ stock: sql`${artworks.stock} - ${l.quantity}`, updatedAt: new Date().toISOString() })
        .where(and(eq(artworks.id, l.artworkId), sql`${artworks.stock} >= ${l.quantity}`))
        .run();
      if (result.changes !== 1) {
        throw new ApiError(409, "CART_UNAVAILABLE", `"${l.title}" was just bought by someone else.`);
      }
      tx.update(artworks)
        .set({ availability: "SOLD" })
        .where(and(eq(artworks.id, l.artworkId), sql`${artworks.stock} <= 0`))
        .run();

      tx.insert(orderItems)
        .values({
          id: newId(),
          orderId: id,
          artworkId: l.artworkId,
          artworkTitle: l.title,
          artworkSlug: l.slug,
          artistName: l.artistName ?? "",
          unitPrice: l.price,
          quantity: l.quantity,
          lineTotal: l.price * l.quantity,
        })
        .run();
    }

    tx.delete(cartItems).where(eq(cartItems.userId, userId)).run();
    return id;
  });

  return created(res, await loadOrder(orderId));
});

export const listMyOrders = asyncHandler(async (req, res) => {
  const rows = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, req.user.id))
    .orderBy(desc(orders.createdAt), desc(orders.orderNumber));
  const result = [];
  for (const o of rows) {
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id));
    result.push({ ...o, items });
  }
  return ok(res, result);
});

export const getMyOrder = asyncHandler(async (req, res) => {
  const order = await loadOrder(req.params.id);
  // 404 (not 403) for someone else's order so ids can't be probed.
  if (!order || order.userId !== req.user.id) throw ApiError.notFound("Order not found.");
  return ok(res, order);
});

export const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await loadOrder(req.params.id);
  if (!order || order.userId !== req.user.id) throw ApiError.notFound("Order not found.");
  if (order.status !== "PENDING") {
    throw ApiError.conflict("Only pending orders can be cancelled. Please contact the gallery.");
  }
  db.transaction((tx) => {
    tx.update(orders).set({ status: "CANCELLED", updatedAt: new Date().toISOString() }).where(eq(orders.id, order.id)).run();
    restock(tx, order.items);
  });
  return ok(res, await loadOrder(order.id));
});

// --------------------------------------------------------------------------
// Admin
// --------------------------------------------------------------------------

export const adminListOrders = asyncHandler(async (req, res) => {
  const { page, pageSize, status, search } = req.query;
  const conditions = [];
  if (status) conditions.push(eq(orders.status, status));
  if (search) {
    const q = `%${search}%`;
    conditions.push(or(like(orders.orderNumber, q), like(orders.customerName, q), like(orders.customerEmail, q)));
  }
  const where = conditions.length ? and(...conditions) : undefined;

  const [{ count }] = await db.select({ count: sql`count(*)` }).from(orders).where(where);
  const rows = await db
    .select()
    .from(orders)
    .where(where)
    .orderBy(desc(orders.createdAt), desc(orders.orderNumber))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const result = [];
  for (const o of rows) {
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, o.id)).orderBy(asc(orderItems.artworkTitle));
    result.push({ ...o, items });
  }
  return ok(res, result, paginationMeta({ page, pageSize, total: Number(count) }));
});

export const adminGetOrder = asyncHandler(async (req, res) => {
  const order = await loadOrder(req.params.id);
  if (!order) throw ApiError.notFound("Order not found.");
  return ok(res, order);
});

export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  const order = await loadOrder(req.params.id);
  if (!order) throw ApiError.notFound("Order not found.");
  const next = req.body.status;
  if (next === order.status) return ok(res, order);
  if (!TRANSITIONS[order.status].includes(next)) {
    throw ApiError.conflict(`An order that is ${order.status.toLowerCase()} cannot be changed to ${next.toLowerCase()}.`);
  }
  db.transaction((tx) => {
    tx.update(orders).set({ status: next, updatedAt: new Date().toISOString() }).where(eq(orders.id, order.id)).run();
    if (next === "CANCELLED") restock(tx, order.items);
  });
  return ok(res, await loadOrder(order.id));
});

export const adminDeleteOrder = asyncHandler(async (req, res) => {
  const order = await loadOrder(req.params.id);
  if (!order) throw ApiError.notFound("Order not found.");
  if (!["CANCELLED", "DELIVERED"].includes(order.status)) {
    throw ApiError.conflict("Cancel the order (which returns the artwork to stock) before deleting it.");
  }
  await db.delete(orders).where(eq(orders.id, order.id));
  return noContent(res);
});
