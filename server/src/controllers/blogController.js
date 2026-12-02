import { and, desc, eq, like, ne, or, sql } from "drizzle-orm";
import { db } from "../db/client.js";
import { blogPosts, users, categories } from "../db/schema.js";
import { ok, created, noContent, ApiError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { newId, uniqueSlug, paginationMeta } from "../utils/helpers.js";

const publicColumns = {
  id: blogPosts.id,
  title: blogPosts.title,
  slug: blogPosts.slug,
  excerpt: blogPosts.excerpt,
  coverImage: blogPosts.coverImage,
  publishedAt: blogPosts.publishedAt,
  isPublished: blogPosts.isPublished,
  authorName: users.name,
  categoryName: categories.name,
  categorySlug: categories.slug,
};

export const listBlogPosts = asyncHandler(async (req, res) => {
  const { page, pageSize, category, search } = req.query;
  const isStaff = req.user?.role === "ADMIN" || req.user?.role === "EDITOR";

  const conditions = [];
  if (!isStaff) conditions.push(eq(blogPosts.isPublished, true));
  if (category) conditions.push(eq(categories.slug, category));
  if (search) conditions.push(or(like(blogPosts.title, `%${search}%`), like(blogPosts.excerpt, `%${search}%`)));
  const where = conditions.length ? and(...conditions) : undefined;

  const [{ count }] = await db
    .select({ count: sql`count(*)` })
    .from(blogPosts)
    .leftJoin(categories, eq(blogPosts.categoryId, categories.id))
    .where(where);

  const rows = await db
    .select(publicColumns)
    .from(blogPosts)
    .leftJoin(users, eq(blogPosts.authorId, users.id))
    .leftJoin(categories, eq(blogPosts.categoryId, categories.id))
    .where(where)
    .orderBy(desc(blogPosts.publishedAt))
    .limit(pageSize)
    .offset((page - 1) * pageSize);

  return ok(res, rows, paginationMeta({ page, pageSize, total: Number(count) }));
});

export const getBlogPostBySlug = asyncHandler(async (req, res) => {
  const [post] = await db
    .select({
      id: blogPosts.id,
      title: blogPosts.title,
      slug: blogPosts.slug,
      excerpt: blogPosts.excerpt,
      content: blogPosts.content,
      coverImage: blogPosts.coverImage,
      publishedAt: blogPosts.publishedAt,
      isPublished: blogPosts.isPublished,
      authorName: users.name,
      categoryId: blogPosts.categoryId,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(blogPosts)
    .leftJoin(users, eq(blogPosts.authorId, users.id))
    .leftJoin(categories, eq(blogPosts.categoryId, categories.id))
    .where(or(eq(blogPosts.slug, req.params.slug), eq(blogPosts.id, req.params.slug)));

  if (!post || (!post.isPublished && !req.user)) throw ApiError.notFound("Article not found.");

  const related = await db
    .select({ id: blogPosts.id, title: blogPosts.title, slug: blogPosts.slug, coverImage: blogPosts.coverImage })
    .from(blogPosts)
    .where(and(eq(blogPosts.isPublished, true), eq(blogPosts.categoryId, post.categoryId ?? ""), ne(blogPosts.id, post.id)))
    .limit(3);

  return ok(res, { ...post, relatedPosts: related });
});

export const createBlogPost = asyncHandler(async (req, res) => {
  const slug = await uniqueSlug(req.body.title, async (candidate) => {
    const [row] = await db.select({ id: blogPosts.id }).from(blogPosts).where(eq(blogPosts.slug, candidate));
    return Boolean(row);
  });

  const record = {
    id: newId(),
    slug,
    title: req.body.title,
    excerpt: req.body.excerpt,
    content: req.body.content,
    coverImage: req.body.coverImage,
    isPublished: req.body.isPublished ?? true,
    categoryId: req.body.categoryId ?? null,
    authorId: req.user.id,
    publishedAt: new Date().toISOString(),
  };

  await db.insert(blogPosts).values(record);
  return created(res, record);
});

export const updateBlogPost = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(blogPosts).where(eq(blogPosts.id, req.params.id));
  if (!existing) throw ApiError.notFound("Article not found.");

  // EDITORs may only edit their own posts; ADMIN may edit any.
  if (req.user.role !== "ADMIN" && existing.authorId !== req.user.id) {
    throw ApiError.forbidden("You can only edit your own articles.");
  }

  let slug = existing.slug;
  if (req.body.title && req.body.title !== existing.title) {
    slug = await uniqueSlug(req.body.title, async (candidate) => {
      const [row] = await db
        .select({ id: blogPosts.id })
        .from(blogPosts)
        .where(and(eq(blogPosts.slug, candidate), ne(blogPosts.id, existing.id)));
      return Boolean(row);
    });
  }

  await db
    .update(blogPosts)
    .set({ ...req.body, slug, updatedAt: new Date().toISOString() })
    .where(eq(blogPosts.id, existing.id));

  const [updated] = await db.select().from(blogPosts).where(eq(blogPosts.id, existing.id));
  return ok(res, updated);
});

export const deleteBlogPost = asyncHandler(async (req, res) => {
  const [existing] = await db.select().from(blogPosts).where(eq(blogPosts.id, req.params.id));
  if (!existing) throw ApiError.notFound("Article not found.");
  if (req.user.role !== "ADMIN" && existing.authorId !== req.user.id) {
    throw ApiError.forbidden("You can only delete your own articles.");
  }
  await db.delete(blogPosts).where(eq(blogPosts.id, existing.id));
  return noContent(res);
});
