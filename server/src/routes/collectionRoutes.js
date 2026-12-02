import { Router } from "express";
import {
  listCollections,
  getCollectionBySlug,
  createCollection,
  updateCollection,
  deleteCollection,
} from "../controllers/collectionController.js";
import { validate } from "../middleware/validate.js";
import { createCollectionSchema, updateCollectionSchema } from "../validators/collectionValidators.js";
import { idParamSchema, slugParamSchema } from "../validators/artworkValidators.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { optionalAuth } from "../middleware/optionalAuth.js";

const router = Router();

router.get("/", optionalAuth, listCollections);
router.get("/:slug", optionalAuth, validate(slugParamSchema), getCollectionBySlug);

router.post("/", requireAuth, requireRole("ADMIN", "EDITOR"), validate(createCollectionSchema), createCollection);
router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN", "EDITOR"),
  validate({ ...idParamSchema, ...updateCollectionSchema }),
  updateCollection
);
router.delete("/:id", requireAuth, requireRole("ADMIN"), validate(idParamSchema), deleteCollection);

export default router;
