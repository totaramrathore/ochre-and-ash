import { and, asc, eq, ne } from "drizzle-orm";
import { db } from "../db/client.js";
import { artists, artworks } from "../db/schema.js";
import { ok, created, noContent, ApiError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { newId, uniqueSlug } from "../utils/helpers.js";

export const listArtists = asyncHandler(async (req, res) => {
  const isStaff = req.user?.role === "ADMIN" || req.user?.role === "EDITOR";
  const rows = await db
    .select()
    .from(artists)
    .where(isStaff ? undefined : eq(artists.isPublished, true))
    .orderBy(asc(artists.order));
  return ok(res, rows);
});

export const getArtistBySlug = asyncHandler(async (req, res) => {
  const [artist] = await db.select().from(artists).where(eq(artists.slug, req.params.slug));
  if (!artist || (!artist.isPublished && !req.user)) throw ApiError.notFound("Artist not found.");

  const artistArtworks = await db
    .select()
    .from(artworks)
    .where(and(eq(artworks.artistId, artist.id), eq(artworks.isPublished, true)))
    .orderBy(asc(artworks.order));

  return ok(res, { ...artist, artworks: artistArtworks });
});

export const createArtist = asyncHandler(async (req, res) => {
  const slug = await uniqueSlug(req.body.name, async (candidate) => {
    const [row] = await db.select({ id: artists.id }).from(artists).where(eq(artists.slug, candidate));
    return Boolean(row);
  });

  const record = {
    id: newId(),
    slug,
    name: req.body.name,
    bio: req.body.bio,
    statement: req.body.statement ?? null,
    specialties: req.body.specialties ?? null,
    profileImage: req.body.profileImage,
    order: req.body.order ?? 0,
    isPublished: req.body.isPublished ?? true,
  };

  await db.insert(artists).values(record);
  return created(res, record);
});

export const updateArtist = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(artists).where(eq(artists.id, req.params.id));
  if (!existing) throw ApiError.notFound("Artist not found.");

  let slug = existing.slug;
  if (req.body.name && req.body.name !== existing.name) {
    slug = await uniqueSlug(req.body.name, async (candidate) => {
      const [row] = await db
        .select({ id: artists.id })
        .from(artists)
        .where(and(eq(artists.slug, candidate), ne(artists.id, existing.id)));
      return Boolean(row);
    });
  }

  await db
    .update(artists)
    .set({ ...req.body, slug, updatedAt: new Date().toISOString() })
    .where(eq(artists.id, existing.id));

  const [updated] = await db.select().from(artists).where(eq(artists.id, existing.id));
  return ok(res, updated);
});

export const deleteArtist = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(artists).where(eq(artists.id, req.params.id));
  if (!existing) throw ApiError.notFound("Artist not found.");

  const [linkedArtwork] = await db.select({ id: artworks.id }).from(artworks).where(eq(artworks.artistId, existing.id));
  if (linkedArtwork) {
    throw ApiError.conflict("This artist still has artworks attached. Reassign or delete those artworks first.");
  }

  await db.delete(artists).where(eq(artists.id, existing.id));
  return noContent(res);
});
