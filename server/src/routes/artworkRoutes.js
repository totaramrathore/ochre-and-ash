import { Router } from "express";
import {
  listArtworks,
  getArtworkBySlug,
  createArtwork,
  updateArtwork,
  deleteArtwork,
  listArtworkMedia,
} from "../controllers/artworkController.js";
import { validate } from "../middleware/validate.js";
import {
  createArtworkSchema,
  updateArtworkSchema,
  listArtworksQuerySchema,
  slugParamSchema,
  idParamSchema,
} from "../validators/artworkValidators.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { optionalAuth } from "../middleware/optionalAuth.js";

const router = Router();

router.get("/", optionalAuth, validate(listArtworksQuerySchema), listArtworks);
router.get("/meta/media", listArtworkMedia);
router.get("/:slug", optionalAuth, validate(slugParamSchema), getArtworkBySlug);

router.post("/", requireAuth, requireRole("ADMIN", "EDITOR"), validate(createArtworkSchema), createArtwork);
router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN", "EDITOR"),
  validate({ ...idParamSchema, ...updateArtworkSchema }),
  updateArtwork
);
router.delete("/:id", requireAuth, requireRole("ADMIN"), validate(idParamSchema), deleteArtwork);

export default router;
