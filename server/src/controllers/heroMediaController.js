import { and, asc, eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { heroMedia } from "../db/schema.js";
import { ok, created, noContent, ApiError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { newId } from "../utils/helpers.js";

// Public: only active slides for the requested page, in display order.
// Staff (Bearer token) additionally see inactive slides, so the admin screen
// can show and toggle them.
export const listHeroMedia = asyncHandler(async (req, res) => {
  const isStaff = req.user?.role === "ADMIN" || req.user?.role === "EDITOR";
  const conditions = [eq(heroMedia.page, req.query.page)];
  if (!isStaff) conditions.push(eq(heroMedia.isActive, true));

  const rows = await db
    .select()
    .from(heroMedia)
    .where(and(...conditions))
    .orderBy(asc(heroMedia.order));

  return ok(res, rows);
});

export const createHeroMediaItem = asyncHandler(async (req, res) => {
  const record = {
    id: newId(),
    page: req.body.page,
    type: req.body.type,
    url: req.body.url,
    order: req.body.order ?? 0,
    isActive: req.body.isActive ?? true,
  };
  await db.insert(heroMedia).values(record);
  return created(res, record);
});

export const updateHeroMediaItem = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(heroMedia).where(eq(heroMedia.id, req.params.id));
  if (!existing) throw ApiError.notFound("Hero media item not found.");

  await db.update(heroMedia).set(req.body).where(eq(heroMedia.id, existing.id));

  const [updated] = await db.select().from(heroMedia).where(eq(heroMedia.id, existing.id));
  return ok(res, updated);
});

export const deleteHeroMediaItem = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(heroMedia).where(eq(heroMedia.id, req.params.id));
  if (!existing) throw ApiError.notFound("Hero media item not found.");
  await db.delete(heroMedia).where(eq(heroMedia.id, existing.id));
  return noContent(res);
});
