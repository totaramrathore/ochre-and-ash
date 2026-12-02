import { and, asc, eq, ne } from "drizzle-orm";
import { db } from "../db/client.js";
import { offerings } from "../db/schema.js";
import { ok, created, noContent, ApiError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { newId, uniqueSlug } from "../utils/helpers.js";

export const listOfferings = asyncHandler(async (req, res) => {
  const isStaff = req.user?.role === "ADMIN" || req.user?.role === "EDITOR";
  const rows = await db
    .select()
    .from(offerings)
    .where(isStaff ? undefined : eq(offerings.isPublished, true))
    .orderBy(asc(offerings.order));
  return ok(res, rows);
});

export const getOfferingBySlug = asyncHandler(async (req, res) => {
  const [offering] = await db.select().from(offerings).where(eq(offerings.slug, req.params.slug));
  if (!offering || (!offering.isPublished && !req.user)) throw ApiError.notFound("Offering not found.");
  return ok(res, offering);
});

export const createOffering = asyncHandler(async (req, res) => {
  const slug = await uniqueSlug(req.body.title, async (candidate) => {
    const [row] = await db.select({ id: offerings.id }).from(offerings).where(eq(offerings.slug, candidate));
    return Boolean(row);
  });

  const record = {
    id: newId(),
    slug,
    title: req.body.title,
    summary: req.body.summary,
    description: req.body.description,
    icon: req.body.icon,
    order: req.body.order ?? 0,
    isPublished: req.body.isPublished ?? true,
  };

  await db.insert(offerings).values(record);
  return created(res, record);
});

export const updateOffering = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(offerings).where(eq(offerings.id, req.params.id));
  if (!existing) throw ApiError.notFound("Offering not found.");

  let slug = existing.slug;
  if (req.body.title && req.body.title !== existing.title) {
    slug = await uniqueSlug(req.body.title, async (candidate) => {
      const [row] = await db
        .select({ id: offerings.id })
        .from(offerings)
        .where(and(eq(offerings.slug, candidate), ne(offerings.id, existing.id)));
      return Boolean(row);
    });
  }

  const updates = { ...req.body, slug, updatedAt: new Date().toISOString() };
  await db.update(offerings).set(updates).where(eq(offerings.id, existing.id));

  const [updated] = await db.select().from(offerings).where(eq(offerings.id, existing.id));
  return ok(res, updated);
});

export const deleteOffering = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(offerings).where(eq(offerings.id, req.params.id));
  if (!existing) throw ApiError.notFound("Offering not found.");
  await db.delete(offerings).where(eq(offerings.id, existing.id));
  return noContent(res);
});
