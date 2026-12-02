import { and, asc, eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { cartItems, artworks, artists } from "../db/schema.js";
import { ok, created, noContent, ApiError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { newId } from "../utils/helpers.js";

// Why an item can't be bought right now, or null if it can. Shared with
// checkout so the cart page and the order endpoint can never disagree.
export function purchaseProblem(row, quantity) {
  if (!row.isPublished) return "This artwork is no longer available.";
  if (row.availability === "SOLD" || row.stock <= 0) return "This artwork has sold.";
  if (row.availability === "NOT_FOR_SALE") return "This artwork is not for sale.";
  if (row.price == null) return "This artwork is price on enquiry.";
  if (quantity > row.stock) return `Only ${row.stock} available.`;
  return null;
}

export async function loadCart(userId) {
  const rows = await db
    .select({
      id: cartItems.id,
      quantity: cartItems.quantity,
      artworkId: artworks.id,
      title: artworks.title,
      slug: artworks.slug,
      coverImage: artworks.coverImage,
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
    .orderBy(asc(cartItems.createdAt));

  let subtotal = 0;
  let itemCount = 0;
  let hasProblems = false;
  const items = rows.map((r) => {
    const problem = purchaseProblem(r, r.quantity);
    if (problem) hasProblems = true;
    else {
      subtotal += r.price * r.quantity;
      itemCount += r.quantity;
    }
    return { ...r, lineTotal: r.price != null ? r.price * r.quantity : 0, problem };
  });

  return { items, subtotal, total: subtotal, itemCount, hasProblems };
}

export const getCart = asyncHandler(async (req, res) => ok(res, await loadCart(req.user.id)));

export const addToCart = asyncHandler(async (req, res) => {
  const { artworkId, quantity } = req.body;
  const [art] = await db.select().from(artworks).where(eq(artworks.id, artworkId));
  if (!art) throw ApiError.notFound("Artwork not found.");

  const [existing] = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.userId, req.user.id), eq(cartItems.artworkId, artworkId)));

  const newQty = (existing?.quantity ?? 0) + quantity;
  const problem = purchaseProblem(art, newQty);
  if (problem) throw ApiError.conflict(problem);

  if (existing) {
    await db
      .update(cartItems)
      .set({ quantity: newQty, updatedAt: new Date().toISOString() })
      .where(eq(cartItems.id, existing.id));
  } else {
    await db.insert(cartItems).values({ id: newId(), userId: req.user.id, artworkId, quantity });
  }
  return created(res, await loadCart(req.user.id));
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const [item] = await db
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.id, req.params.id), eq(cartItems.userId, req.user.id)));
  if (!item) throw ApiError.notFound("Cart item not found.");

  const [art] = await db.select().from(artworks).where(eq(artworks.id, item.artworkId));
  const problem = purchaseProblem(art, req.body.quantity);
  if (problem) throw ApiError.conflict(problem);

  await db
    .update(cartItems)
    .set({ quantity: req.body.quantity, updatedAt: new Date().toISOString() })
    .where(eq(cartItems.id, item.id));
  return ok(res, await loadCart(req.user.id));
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const result = await db
    .delete(cartItems)
    .where(and(eq(cartItems.id, req.params.id), eq(cartItems.userId, req.user.id)));
  if (result.rowsAffected === 0) throw ApiError.notFound("Cart item not found.");
  return ok(res, await loadCart(req.user.id));
});

export const clearCart = asyncHandler(async (req, res) => {
  await db.delete(cartItems).where(eq(cartItems.userId, req.user.id));
  return noContent(res);
});
