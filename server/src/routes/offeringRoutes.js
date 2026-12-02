import { Router } from "express";
import {
  listOfferings,
  getOfferingBySlug,
  createOffering,
  updateOffering,
  deleteOffering,
} from "../controllers/offeringController.js";
import { validate } from "../middleware/validate.js";
import { createOfferingSchema, updateOfferingSchema } from "../validators/collectionValidators.js";
import { idParamSchema, slugParamSchema } from "../validators/artworkValidators.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { optionalAuth } from "../middleware/optionalAuth.js";

const router = Router();

router.get("/", optionalAuth, listOfferings);
router.get("/:slug", optionalAuth, validate(slugParamSchema), getOfferingBySlug);

router.post("/", requireAuth, requireRole("ADMIN", "EDITOR"), validate(createOfferingSchema), createOffering);
router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN", "EDITOR"),
  validate({ ...idParamSchema, ...updateOfferingSchema }),
  updateOffering
);
router.delete("/:id", requireAuth, requireRole("ADMIN"), validate(idParamSchema), deleteOffering);

export default router;
