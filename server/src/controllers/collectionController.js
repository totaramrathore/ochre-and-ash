import { and, asc, eq, ne } from "drizzle-orm";
import { db } from "../db/client.js";
import { collections, artworks, artists } from "../db/schema.js";
import { ok, created, noContent, ApiError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { newId, uniqueSlug } from "../utils/helpers.js";

export const listCollections = asyncHandler(async (req, res) => {
  const isStaff = req.user?.role === "ADMIN" || req.user?.role === "EDITOR";
  const rows = await db
    .select()
    .from(collections)
    .where(isStaff ? undefined : eq(collections.isPublished, true))
    .orderBy(asc(collections.order));
  return ok(res, rows);
});

export const getCollectionBySlug = asyncHandler(async (req, res) => {
  const [collection] = await db.select().from(collections).where(eq(collections.slug, req.params.slug));
  if (!collection || (!collection.isPublished && !req.user)) throw ApiError.notFound("Collection not found.");

  const items = await db
    .select({
      id: artworks.id,
      title: artworks.title,
      slug: artworks.slug,
      medium: artworks.medium,
      year: artworks.year,
      price: artworks.price,
      availability: artworks.availability,
      coverImage: artworks.coverImage,
      artistName: artists.name,
    })
    .from(artworks)
    .leftJoin(artists, eq(artworks.artistId, artists.id))
    .where(and(eq(artworks.collectionId, collection.id), eq(artworks.isPublished, true)))
    .orderBy(asc(artworks.order));

  return ok(res, { ...collection, artworks: items });
});

export const createCollection = asyncHandler(async (req, res) => {
  const slug = await uniqueSlug(req.body.title, async (candidate) => {
    const [row] = await db.select({ id: collections.id }).from(collections).where(eq(collections.slug, candidate));
    return Boolean(row);
  });

  const record = {
    id: newId(),
    slug,
    title: req.body.title,
    description: req.body.description,
    coverImage: req.body.coverImage,
    isFeatured: req.body.isFeatured ?? false,
    isPublished: req.body.isPublished ?? true,
    order: req.body.order ?? 0,
  };

  await db.insert(collections).values(record);
  return created(res, record);
});

export const updateCollection = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(collections).where(eq(collections.id, req.params.id));
  if (!existing) throw ApiError.notFound("Collection not found.");

  let slug = existing.slug;
  if (req.body.title && req.body.title !== existing.title) {
    slug = await uniqueSlug(req.body.title, async (candidate) => {
      const [row] = await db
        .select({ id: collections.id })
        .from(collections)
        .where(and(eq(collections.slug, candidate), ne(collections.id, existing.id)));
      return Boolean(row);
    });
  }

  await db
    .update(collections)
    .set({ ...req.body, slug, updatedAt: new Date().toISOString() })
    .where(eq(collections.id, existing.id));

  const [updated] = await db.select().from(collections).where(eq(collections.id, existing.id));
  return ok(res, updated);
});

export const deleteCollection = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(collections).where(eq(collections.id, req.params.id));
  if (!existing) throw ApiError.notFound("Collection not found.");
  await db.update(artworks).set({ collectionId: null }).where(eq(artworks.collectionId, existing.id));
  await db.delete(collections).where(eq(collections.id, existing.id));
  return noContent(res);
});
