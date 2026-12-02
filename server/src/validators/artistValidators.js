import { z } from "zod";

export const createArtistSchema = {
  body: z.object({
    name: z.string().trim().min(2).max(120),
    bio: z.string().trim().min(20),
    statement: z.string().trim().max(2000).optional().nullable(),
    specialties: z.string().trim().max(200).optional().nullable(),
    profileImage: z.string().trim().min(1),
    isPublished: z.coerce.boolean().optional(),
    order: z.coerce.number().int().min(0).optional(),
  }),
};

export const updateArtistSchema = { body: createArtistSchema.body.partial() };
