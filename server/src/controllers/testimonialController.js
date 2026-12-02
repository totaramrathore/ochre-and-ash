import { asc, eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { testimonials } from "../db/schema.js";
import { ok, created, noContent, ApiError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { newId } from "../utils/helpers.js";

export const listTestimonials = asyncHandler(async (req, res) => {
  const isStaff = req.user?.role === "ADMIN" || req.user?.role === "EDITOR";
  const rows = await db
    .select()
    .from(testimonials)
    .where(isStaff ? undefined : eq(testimonials.isPublished, true))
    .orderBy(asc(testimonials.order));
  return ok(res, rows);
});

export const createTestimonial = asyncHandler(async (req, res) => {
  const record = {
    id: newId(),
    clientName: req.body.clientName,
    clientRole: req.body.clientRole ?? null,
    quote: req.body.quote,
    rating: req.body.rating ?? 5,
    avatar: req.body.avatar ?? null,
    isPublished: req.body.isPublished ?? true,
    order: req.body.order ?? 0,
  };
  await db.insert(testimonials).values(record);
  return created(res, record);
});

export const updateTestimonial = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(testimonials).where(eq(testimonials.id, req.params.id));
  if (!existing) throw ApiError.notFound("Testimonial not found.");
  await db.update(testimonials).set(req.body).where(eq(testimonials.id, existing.id));
  const [updated] = await db.select().from(testimonials).where(eq(testimonials.id, existing.id));
  return ok(res, updated);
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(testimonials).where(eq(testimonials.id, req.params.id));
  if (!existing) throw ApiError.notFound("Testimonial not found.");
  await db.delete(testimonials).where(eq(testimonials.id, existing.id));
  return noContent(res);
});
