import { z } from "zod";

export const createCollectionSchema = {
  body: z.object({
    title: z.string().trim().min(2).max(160),
    description: z.string().trim().min(10),
    coverImage: z.string().trim().min(1),
    isFeatured: z.coerce.boolean().optional(),
    isPublished: z.coerce.boolean().optional(),
    order: z.coerce.number().int().min(0).optional(),
  }),
};

export const updateCollectionSchema = { body: createCollectionSchema.body.partial() };

export const createOfferingSchema = {
  body: z.object({
    title: z.string().trim().min(3).max(120),
    summary: z.string().trim().min(10).max(240),
    description: z.string().trim().min(20),
    icon: z.string().trim().min(1).max(60),
    order: z.coerce.number().int().min(0).optional(),
    isPublished: z.coerce.boolean().optional(),
  }),
};

export const updateOfferingSchema = { body: createOfferingSchema.body.partial() };
