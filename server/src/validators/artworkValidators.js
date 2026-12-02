import { z } from "zod";

const imageInput = z.object({
  url: z.string().trim().min(1),
  altText: z.string().trim().min(1),
  order: z.coerce.number().int().min(0).optional(),
});

export const createArtworkSchema = {
  body: z.object({
    title: z.string().trim().min(2).max(160),
    medium: z.string().trim().min(2).max(120),
    style: z.string().trim().max(80).optional().nullable(),
    dimensions: z.string().trim().max(60).optional().nullable(),
    year: z.coerce.number().int().min(1800).max(2100),
    price: z.coerce.number().int().min(0).optional().nullable(),
    stock: z.coerce.number().int().min(0).max(1000).optional(),
    availability: z.enum(["AVAILABLE", "SOLD", "NOT_FOR_SALE"]).optional(),
    summary: z.string().trim().min(10).max(300),
    description: z.string().trim().min(20),
    coverImage: z.string().trim().min(1),
    isFeatured: z.coerce.boolean().optional(),
    isPublished: z.coerce.boolean().optional(),
    order: z.coerce.number().int().min(0).optional(),
    artistId: z.string().uuid(),
    categoryId: z.string().uuid().optional().nullable(),
    collectionId: z.string().uuid().optional().nullable(),
    images: z.array(imageInput).optional(),
  }),
};

export const updateArtworkSchema = { body: createArtworkSchema.body.partial() };

export const listArtworksQuerySchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(9),
    category: z.string().trim().optional(),
    artist: z.string().trim().optional(),
    collection: z.string().trim().optional(),
    availability: z.enum(["AVAILABLE", "SOLD", "NOT_FOR_SALE"]).optional(),
    featured: z.coerce.boolean().optional(),
    search: z.string().trim().max(120).optional(),
  }),
};

export const slugParamSchema = {
  params: z.object({ slug: z.string().trim().min(1) }),
};

export const idParamSchema = {
  params: z.object({ id: z.string().uuid() }),
};
