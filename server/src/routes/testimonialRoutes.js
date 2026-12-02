import { Router } from "express";
import {
  listTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from "../controllers/testimonialController.js";
import { validate } from "../middleware/validate.js";
import { createTestimonialSchema, updateTestimonialSchema } from "../validators/miscValidators.js";
import { idParamSchema } from "../validators/artworkValidators.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { optionalAuth } from "../middleware/optionalAuth.js";

const router = Router();

router.get("/", optionalAuth, listTestimonials);
router.post("/", requireAuth, requireRole("ADMIN", "EDITOR"), validate(createTestimonialSchema), createTestimonial);
router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN", "EDITOR"),
  validate({ ...idParamSchema, ...updateTestimonialSchema }),
  updateTestimonial
);
router.delete("/:id", requireAuth, requireRole("ADMIN"), validate(idParamSchema), deleteTestimonial);

export default router;
