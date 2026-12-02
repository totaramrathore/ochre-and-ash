import { and, asc, desc, eq, like, ne, or, sql } from "drizzle-orm";
import { db } from "../db/client.js";
import { artworks, artworkImages, artists, categories, collections } from "../db/schema.js";
import { ok, created, noContent, ApiError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { newId, uniqueSlug, paginationMeta } from "../utils/helpers.js";


// Keeps `stock` and `availability` consistent when staff edit either one:
// SOLD means no stock; marking something AVAILABLE with no stock gives it one
// unit; changing stock alone flips SOLD <-> AVAILABLE accordingly.
function reconcileInventory(fields, existing) {
  const out = { ...fields };
  const curStock = existing?.stock ?? 1;
  const curAvail = existing?.availability ?? "AVAILABLE";
  if (out.availability === "SOLD") {
    out.stock = 0;
  } else if (out.availability === "AVAILABLE") {
    if (out.stock !== undefined && out.stock <= 0) out.availability = "SOLD"; // explicit zero stock wins
    else if (out.stock === undefined && curStock <= 0) out.stock = 1;
  } else if (out.availability === undefined && out.stock !== undefined) {
    if (out.stock <= 0 && curAvail === "AVAILABLE") out.availability = "SOLD";
    else if (out.stock > 0 && curAvail === "SOLD") out.availability = "AVAILABLE";
  }
  return out;
}

export const listArtworks = asyncHandler(async (req, res) => {
  const { page, pageSize, category, artist, collection, availability, featured, search } = req.query;
  const isStaff = req.user?.role === "ADMIN" || req.user?.role === "EDITOR";

  const conditions = [];
  if (!isStaff) conditions.push(eq(artworks.isPublished, true));
  if (category) conditions.push(eq(categories.slug, category));
  if (artist) conditions.push(eq(artists.slug, artist));
  if (collection) conditions.push(eq(collections.slug, collection));
  if (availability) conditions.push(eq(artworks.availability, availability));
  if (featured !== undefined) conditions.push(eq(artworks.isFeatured, featured));
  if (search) {
    conditions.push(
      or(like(artworks.title, `%${search}%`), like(artworks.summary, `%${search}%`), like(artworks.medium, `%${search}%`))
    );
  }
  const where = conditions.length ? and(...conditions) : undefined;

  const baseQuery = db
    .select({
      id: artworks.id,
      title: artworks.title,
      slug: artworks.slug,
      medium: artworks.medium,
      style: artworks.style,
      year: artworks.year,
      price: artworks.price,
      stock: artworks.stock,
      availability: artworks.availability,
      summary: artworks.summary,
      coverImage: artworks.coverImage,
      isFeatured: artworks.isFeatured,
      isPublished: artworks.isPublished,
      order: artworks.order,
      artistName: artists.name,
      artistSlug: artists.slug,
      categoryName: categories.name,
      categorySlug: categories.slug,
      collectionTitle: collections.title,
      collectionSlug: collections.slug,
    })
    .from(artworks)
    .leftJoin(artists, eq(artworks.artistId, artists.id))
    .leftJoin(categories, eq(artworks.categoryId, categories.id))
    .leftJoin(collections, eq(artworks.collectionId, collections.id))
    .where(where);

  const [{ count }] = await db
    .select({ count: sql`count(*)` })
    .from(artworks)
    .leftJoin(artists, eq(artworks.artistId, artists.id))
    .leftJoin(categories, eq(artworks.categoryId, categories.id))
    .leftJoin(collections, eq(artworks.collectionId, collections.id))
    .where(where);

  const rows = await baseQuery
    .orderBy(asc(artworks.order), desc(artworks.year))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return ok(res, rows, paginationMeta({ page, pageSize, total: Number(count) }));
});

export const getArtworkBySlug = asyncHandler(async (req, res) => {
  const [artwork] = await db
    .select({
      id: artworks.id,
      title: artworks.title,
      slug: artworks.slug,
      medium: artworks.medium,
      style: artworks.style,
      dimensions: artworks.dimensions,
      year: artworks.year,
      price: artworks.price,
      stock: artworks.stock,
      availability: artworks.availability,
      summary: artworks.summary,
      description: artworks.description,
      coverImage: artworks.coverImage,
      isFeatured: artworks.isFeatured,
      isPublished: artworks.isPublished,
      artistId: artworks.artistId,
      categoryId: artworks.categoryId,
      collectionId: artworks.collectionId,
      artistName: artists.name,
      artistSlug: artists.slug,
      artistProfileImage: artists.profileImage,
      categoryName: categories.name,
      categorySlug: categories.slug,
      collectionTitle: collections.title,
      collectionSlug: collections.slug,
    })
    .from(artworks)
    .leftJoin(artists, eq(artworks.artistId, artists.id))
    .leftJoin(categories, eq(artworks.categoryId, categories.id))
    .leftJoin(collections, eq(artworks.collectionId, collections.id))
    .where(or(eq(artworks.slug, req.params.slug), eq(artworks.id, req.params.slug)));

  if (!artwork || (!artwork.isPublished && !req.user)) throw ApiError.notFound("Artwork not found.");

  const images = await db
    .select()
    .from(artworkImages)
    .where(eq(artworkImages.artworkId, artwork.id))
    .orderBy(asc(artworkImages.order));

  const related = await db
    .select({
      id: artworks.id,
      title: artworks.title,
      slug: artworks.slug,
      coverImage: artworks.coverImage,
      medium: artworks.medium,
      availability: artworks.availability,
    })
    .from(artworks)
    .where(and(eq(artworks.isPublished, true), eq(artworks.artistId, artwork.artistId), ne(artworks.id, artwork.id)))
    .limit(3);

  return ok(res, { ...artwork, images, relatedArtworks: related });
});

export const createArtwork = asyncHandler(async (req, res) => {
  const slug = await uniqueSlug(req.body.title, async (candidate) => {
    const [row] = await db.select({ id: artworks.id }).from(artworks).where(eq(artworks.slug, candidate));
    return Boolean(row);
  });

  const id = newId();
  const { images, ...rawFields } = req.body;
  const fields = reconcileInventory(rawFields, null);

  await db.insert(artworks).values({
    id,
    slug,
    ...fields,
    price: fields.price ?? null,
    availability: fields.availability ?? "AVAILABLE",
    isFeatured: fields.isFeatured ?? false,
    isPublished: fields.isPublished ?? true,
    order: fields.order ?? 0,
  });

  if (Array.isArray(images) && images.length) {
    await db.insert(artworkImages).values(
      images.map((img, index) => ({
        id: newId(),
        artworkId: id,
        url: img.url,
        altText: img.altText,
        order: img.order ?? index,
      }))
    );
  }

  const [record] = await db.select().from(artworks).where(eq(artworks.id, id));
  return created(res, record);
});

export const updateArtwork = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(artworks).where(eq(artworks.id, req.params.id));
  if (!existing) throw ApiError.notFound("Artwork not found.");

  const { images, ...rawFields } = req.body;
  const fields = reconcileInventory(rawFields, existing);
  let slug = existing.slug;
  if (fields.title && fields.title !== existing.title) {
    slug = await uniqueSlug(fields.title, async (candidate) => {
      const [row] = await db
        .select({ id: artworks.id })
        .from(artworks)
        .where(and(eq(artworks.slug, candidate), ne(artworks.id, existing.id)));
      return Boolean(row);
    });
  }

  await db
    .update(artworks)
    .set({ ...fields, slug, updatedAt: new Date().toISOString() })
    .where(eq(artworks.id, existing.id));

  if (Array.isArray(images)) {
    await db.delete(artworkImages).where(eq(artworkImages.artworkId, existing.id));
    if (images.length) {
      await db.insert(artworkImages).values(
        images.map((img, index) => ({
          id: newId(),
          artworkId: existing.id,
          url: img.url,
          altText: img.altText,
          order: img.order ?? index,
        }))
      );
    }
  }

  const [updated] = await db.select().from(artworks).where(eq(artworks.id, existing.id));
  return ok(res, updated);
});

export const deleteArtwork = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(artworks).where(eq(artworks.id, req.params.id));
  if (!existing) throw ApiError.notFound("Artwork not found.");
  await db.delete(artworks).where(eq(artworks.id, existing.id)); // images cascade via FK
  return noContent(res);
});

export const listArtworkMedia = asyncHandler(async (req, res) => {
  const rows = await db.selectDistinct({ medium: artworks.medium }).from(artworks).where(eq(artworks.isPublished, true));
  return ok(res, rows.map((r) => r.medium));
});
