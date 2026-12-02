import { z } from "zod";

export const createBlogPostSchema = {
  body: z.object({
    title: z.string().trim().min(3).max(160),
    excerpt: z.string().trim().min(10).max(300),
    content: z.string().trim().min(50),
    coverImage: z.string().trim().min(1),
    isPublished: z.coerce.boolean().optional(),
    categoryId: z.string().uuid().optional().nullable(),
  }),
};

export const updateBlogPostSchema = { body: createBlogPostSchema.body.partial() };

export const listBlogQuerySchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(6),
    category: z.string().trim().optional(),
    search: z.string().trim().max(120).optional(),
  }),
};
