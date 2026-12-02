import { desc, eq, sql } from "drizzle-orm";
import { db } from "../db/client.js";
import { contactSubmissions } from "../db/schema.js";
import { ok, created, noContent, ApiError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { newId, paginationMeta } from "../utils/helpers.js";

export const createSubmission = asyncHandler(async (req, res) => {
  const { website, ...body } = req.body;
  if (website) {
    // Honeypot tripped — silently succeed so the bot doesn't learn anything,
    // but never persist or notify.
    return created(res, { message: "Thank you for reaching out. Our team will be in touch shortly." });
  }

  const record = {
    id: newId(),
    name: body.name,
    email: body.email,
    phone: body.phone || null,
    enquiryType: body.enquiryType || null,
    artworkOfInterest: body.artworkOfInterest || null,
    budgetRange: body.budgetRange || null,
    message: body.message,
    status: "NEW",
  };
  await db.insert(contactSubmissions).values(record);
  return created(res, { message: "Thank you for reaching out. Our team will be in touch shortly." });
});

export const listSubmissions = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const pageSize = Math.min(Number(req.query.pageSize) || 20, 50);

  const [{ count }] = await db.select({ count: sql`count(*)` }).from(contactSubmissions);
  const rows = await db
    .select()
    .from(contactSubmissions)
    .orderBy(desc(contactSubmissions.createdAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return ok(res, rows, paginationMeta({ page, pageSize, total: Number(count) }));
});

export const updateSubmissionStatus = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(contactSubmissions).where(eq(contactSubmissions.id, req.params.id));
  if (!existing) throw ApiError.notFound("Submission not found.");
  await db.update(contactSubmissions).set({ status: req.body.status }).where(eq(contactSubmissions.id, existing.id));
  const [updated] = await db.select().from(contactSubmissions).where(eq(contactSubmissions.id, existing.id));
  return ok(res, updated);
});

export const deleteSubmission = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(contactSubmissions).where(eq(contactSubmissions.id, req.params.id));
  if (!existing) throw ApiError.notFound("Submission not found.");
  await db.delete(contactSubmissions).where(eq(contactSubmissions.id, existing.id));
  return noContent(res);
});
