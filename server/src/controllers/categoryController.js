import { asc, eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { categories, artworks, blogPosts } from "../db/schema.js";
import { ok, created, noContent, ApiError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { newId, uniqueSlug } from "../utils/helpers.js";

export const listCategories = asyncHandler(async (req, res) => {
  const { type } = req.query;
  const rows = await db
    .select()
    .from(categories)
    .where(type ? eq(categories.type, type) : undefined)
    .orderBy(asc(categories.name));
  return ok(res, rows);
});

export const createCategory = asyncHandler(async (req, res) => {
  const slug = await uniqueSlug(req.body.name, async (candidate) => {
    const [row] = await db.select({ id: categories.id }).from(categories).where(eq(categories.slug, candidate));
    return Boolean(row);
  });
  const record = { id: newId(), slug, name: req.body.name, type: req.body.type };
  await db.insert(categories).values(record);
  return created(res, record);
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(categories).where(eq(categories.id, req.params.id));
  if (!existing) throw ApiError.notFound("Category not found.");
  await db.update(artworks).set({ categoryId: null }).where(eq(artworks.categoryId, existing.id));
  await db.update(blogPosts).set({ categoryId: null }).where(eq(blogPosts.categoryId, existing.id));
  await db.delete(categories).where(eq(categories.id, existing.id));
  return noContent(res);
});
