import { and, asc, desc, eq, like, or, sql } from "drizzle-orm";
import { randomInt } from "node:crypto";
import { db, withWriteTransaction } from "../db/client.js";
import { cartItems, artworks, artists, orders, orderItems } from "../db/schema.js";
import { ok, created, noContent, ApiError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { newId, paginationMeta } from "../utils/helpers.js";
import { purchaseProblem } from "./cartController.js";

const SHIPPING_FEE = 0;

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

async function restock(tx, items) {
  for (const item of items) {
    if (!item.artworkId) continue;

    await tx.update(artworks)
      .set({
        stock: sql`${artworks.stock} + ${item.quantity}`,
        availability: sql`CASE WHEN ${artworks.availability} = 'SOLD' THEN 'AVAILABLE' ELSE ${artworks.availability} END`,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(artworks.id, item.artworkId));
  }
}

// --------------------------------------------------------------------------
// Customer
// --------------------------------------------------------------------------

export const checkout = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const details = req.body;

  const orderId = await withWriteTransaction(async (tx) => {
    const lines = await tx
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
      .where(eq(cartItems.userId, userId));

    if (lines.length === 0) {
      throw ApiError.badRequest("Your cart is empty.");
    }

    const problems = [];
    for (const line of lines) {
      const problem = purchaseProblem(line, line.quantity);
      if (problem) problems.push({ path: line.title, message: problem });
    }

    if (problems.length) {
      throw new ApiError(
        409,
        "CART_UNAVAILABLE",
        "Some items in your cart are no longer available. Please review your cart.",
        problems
      );
    }

    const subtotal = lines.reduce(
      (sum, line) => sum + line.price * line.quantity,
      0
    );

    const id = newId();
    let orderNumber = makeOrderNumber();

    let orderNumberAvailable = false;

    for (let attempt = 0; attempt < 10 && !orderNumberAvailable; attempt++) {
      const [existing] = await tx
        .select({ id: orders.id })
        .from(orders)
        .where(eq(orders.orderNumber, orderNumber))
        .limit(1);

      orderNumberAvailable = !existing;

      if (!orderNumberAvailable) {
        orderNumber = makeOrderNumber();
      }
    }

    if (!orderNumberAvailable) {
      throw new ApiError(
        500,
        "ORDER_NUMBER_GENERATION_FAILED",
        "Could not generate a unique order number. Please try again."
      );
    }

    await tx.insert(orders).values({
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
    });

    for (const line of lines) {
      const result = await tx
        .update(artworks)
        .set({
          stock: sql`${artworks.stock} - ${line.quantity}`,
          updatedAt: new Date().toISOString(),
        })
        .where(
          and(
            eq(artworks.id, line.artworkId),
            sql`${artworks.stock} >= ${line.quantity}`
          )
        );

      if (result.rowsAffected !== 1) {
        throw new ApiError(
          409,
          "CART_UNAVAILABLE",
          `"${line.title}" was just bought by someone else.`
        );
      }

      await tx.update(artworks)
        .set({ availability: "SOLD" })
        .where(
          and(
            eq(artworks.id, line.artworkId),
            sql`${artworks.stock} <= 0`
          )
        );

      await tx.insert(orderItems).values({
        id: newId(),
        orderId: id,
        artworkId: line.artworkId,
        artworkTitle: line.title,
        artworkSlug: line.slug,
        artistName: line.artistName ?? "",
        unitPrice: line.price,
        quantity: line.quantity,
        lineTotal: line.price * line.quantity,
      });
    }

    await tx.delete(cartItems).where(eq(cartItems.userId, userId));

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
  for (const order of rows) {
    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id));

    result.push({ ...order, items });
  }

  return ok(res, result);
});

export const getMyOrder = asyncHandler(async (req, res) => {
  const order = await loadOrder(req.params.id);

  if (!order || order.userId !== req.user.id) {
    throw ApiError.notFound("Order not found.");
  }

  return ok(res, order);
});

export const cancelMyOrder = asyncHandler(async (req, res) => {
  const orderId = req.params.id;
  const userId = req.user.id;

  await withWriteTransaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(orders)
      .where(eq(orders.id, orderId));

    if (!order || order.userId !== userId) {
      throw ApiError.notFound("Order not found.");
    }

    if (order.status !== "PENDING") {
      throw ApiError.conflict(
        "Only pending orders can be cancelled. Please contact the gallery."
      );
    }

    const result = await tx
      .update(orders)
      .set({ status: "CANCELLED", updatedAt: new Date().toISOString() })
      .where(and(eq(orders.id, orderId), eq(orders.status, "PENDING")));

    if (result.rowsAffected !== 1) {
      throw ApiError.conflict("This order has already been updated.");
    }

    const items = await tx
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, orderId));

    await restock(tx, items);
  });

  return ok(res, await loadOrder(orderId));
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
    conditions.push(
      or(
        like(orders.orderNumber, q),
        like(orders.customerName, q),
        like(orders.customerEmail, q)
      )
    );
  }

  const where = conditions.length ? and(...conditions) : undefined;

  const [{ count }] = await db
    .select({ count: sql`count(*)` })
    .from(orders)
    .where(where);

  const rows = await db
    .select()
    .from(orders)
    .where(where)
    .orderBy(desc(orders.createdAt), desc(orders.orderNumber))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  const result = [];

  for (const order of rows) {
    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.id))
      .orderBy(asc(orderItems.artworkTitle));

    result.push({ ...order, items });
  }

  return ok(
    res,
    result,
    paginationMeta({ page, pageSize, total: Number(count) })
  );
});

export const adminGetOrder = asyncHandler(async (req, res) => {
  const order = await loadOrder(req.params.id);

  if (!order) throw ApiError.notFound("Order not found.");

  return ok(res, order);
});

export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  const orderId = req.params.id;
  const next = req.body.status;

  await withWriteTransaction(async (tx) => {
    const [order] = await tx
      .select()
      .from(orders)
      .where(eq(orders.id, orderId));

    if (!order) throw ApiError.notFound("Order not found.");

    if (next === order.status) return;

    if (!TRANSITIONS[order.status].includes(next)) {
      throw ApiError.conflict(
        `An order that is ${order.status.toLowerCase()} cannot be changed to ${next.toLowerCase()}.`
      );
    }

    const result = await tx
      .update(orders)
      .set({ status: next, updatedAt: new Date().toISOString() })
      .where(and(eq(orders.id, orderId), eq(orders.status, order.status)));

    if (result.rowsAffected !== 1) {
      throw ApiError.conflict("This order has already been updated.");
    }

    if (next === "CANCELLED") {
      const items = await tx
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));

      await restock(tx, items);
    }
  });

  return ok(res, await loadOrder(orderId));
});

export const adminDeleteOrder = asyncHandler(async (req, res) => {
  const order = await loadOrder(req.params.id);

  if (!order) throw ApiError.notFound("Order not found.");

  if (!["CANCELLED", "DELIVERED"].includes(order.status)) {
    throw ApiError.conflict(
      "Cancel the order (which returns the artwork to stock) before deleting it."
    );
  }

  await db.delete(orders).where(eq(orders.id, order.id));

  return noContent(res);
});
