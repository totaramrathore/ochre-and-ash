import { z } from "zod";

export const createCategorySchema = {
  body: z.object({
    name: z.string().trim().min(2).max(80),
    type: z.enum(["ARTWORK", "BLOG"]),
  }),
};

export const createTestimonialSchema = {
  body: z.object({
    clientName: z.string().trim().min(2).max(120),
    clientRole: z.string().trim().max(120).optional().nullable(),
    quote: z.string().trim().min(10).max(600),
    rating: z.coerce.number().int().min(1).max(5).optional(),
    avatar: z.string().trim().optional().nullable(),
    isPublished: z.coerce.boolean().optional(),
    order: z.coerce.number().int().min(0).optional(),
  }),
};

export const updateTestimonialSchema = { body: createTestimonialSchema.body.partial() };

export const createContactSubmissionSchema = {
  body: z.object({
    name: z.string().trim().min(2, "Please enter your name.").max(120),
    email: z.string().trim().email("Enter a valid email address."),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+()\-.\s]{7,20}$/, "Enter a valid phone number.")
      .optional()
      .or(z.literal("")),
    enquiryType: z.string().trim().max(80).optional().or(z.literal("")),
    artworkOfInterest: z.string().trim().max(160).optional().or(z.literal("")),
    budgetRange: z.string().trim().max(80).optional().or(z.literal("")),
    message: z.string().trim().min(10, "Message must be at least 10 characters.").max(2000),
    // Honeypot field: real users never fill this in; bots typically do. It
    // must pass validation so the response can look identical either way —
    // rejection happens silently in the controller, not here.
    website: z.string().optional().or(z.literal("")),
  }),
};

export const updateSubmissionStatusSchema = {
  body: z.object({ status: z.enum(["NEW", "READ", "ARCHIVED"]) }),
};
