import { eq, sql } from "drizzle-orm";
import { db } from "../db/client.js";
import { artworks, artists, collections, blogPosts, offerings, contactSubmissions, testimonials, orders } from "../db/schema.js";
import { ok } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    [{ artworkCount }],
    [{ artistCount }],
    [{ collectionCount }],
    [{ blogCount }],
    [{ offeringCount }],
    [{ testimonialCount }],
    [{ newSubmissions }],
    [{ totalSubmissions }],
    [{ orderCount }],
    [{ pendingOrders }],
    [{ revenue }],
  ] = await Promise.all([
    db.select({ artworkCount: sql`count(*)` }).from(artworks),
    db.select({ artistCount: sql`count(*)` }).from(artists),
    db.select({ collectionCount: sql`count(*)` }).from(collections),
    db.select({ blogCount: sql`count(*)` }).from(blogPosts),
    db.select({ offeringCount: sql`count(*)` }).from(offerings),
    db.select({ testimonialCount: sql`count(*)` }).from(testimonials),
    db.select({ newSubmissions: sql`count(*)` }).from(contactSubmissions).where(eq(contactSubmissions.status, "NEW")),
    db.select({ totalSubmissions: sql`count(*)` }).from(contactSubmissions),
    db.select({ orderCount: sql`count(*)` }).from(orders),
    db.select({ pendingOrders: sql`count(*)` }).from(orders).where(eq(orders.status, "PENDING")),
    db.select({ revenue: sql`coalesce(sum(total), 0)` }).from(orders).where(sql`${orders.status} <> 'CANCELLED'`),
  ]);

  return ok(res, {
    artworks: Number(artworkCount),
    artists: Number(artistCount),
    collections: Number(collectionCount),
    blogPosts: Number(blogCount),
    offerings: Number(offeringCount),
    testimonials: Number(testimonialCount),
    newSubmissions: Number(newSubmissions),
    totalSubmissions: Number(totalSubmissions),
    orders: Number(orderCount),
    pendingOrders: Number(pendingOrders),
    revenue: Number(revenue),
  });
});
