import { z } from "zod";

// The single source of truth for which sections can have rotating hero media.
// Mirrored on the frontend (client/src/utils/heroPages.js) for the admin
// dropdown — keep the two lists in sync if a page is added or removed.
export const HERO_PAGE_KEYS = [
  "home",
  "home_intro", // the two side-by-side images in the homepage "Our philosophy" section (first two by order are used)
  "about",
  "gallery",
  "artists",
  "collections",
  "commissions",
  "blog",
  "contact",
];

export const createHeroMediaSchema = {
  body: z.object({
    page: z.enum(HERO_PAGE_KEYS),
    type: z.enum(["IMAGE", "VIDEO"]),
    url: z.string().trim().min(1),
    order: z.coerce.number().int().min(0).optional(),
    isActive: z.coerce.boolean().optional(),
  }),
};

export const updateHeroMediaSchema = { body: createHeroMediaSchema.body.partial() };

export const listHeroMediaQuerySchema = {
  query: z.object({
    page: z.enum(HERO_PAGE_KEYS),
  }),
};
