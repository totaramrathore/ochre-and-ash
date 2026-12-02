import { Router } from "express";
import {
  listArtists,
  getArtistBySlug,
  createArtist,
  updateArtist,
  deleteArtist,
} from "../controllers/artistController.js";
import { validate } from "../middleware/validate.js";
import { createArtistSchema, updateArtistSchema } from "../validators/artistValidators.js";
import { idParamSchema, slugParamSchema } from "../validators/artworkValidators.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { optionalAuth } from "../middleware/optionalAuth.js";

const router = Router();

router.get("/", optionalAuth, listArtists);
router.get("/:slug", optionalAuth, validate(slugParamSchema), getArtistBySlug);

router.post("/", requireAuth, requireRole("ADMIN", "EDITOR"), validate(createArtistSchema), createArtist);
router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN", "EDITOR"),
  validate({ ...idParamSchema, ...updateArtistSchema }),
  updateArtist
);
router.delete("/:id", requireAuth, requireRole("ADMIN"), validate(idParamSchema), deleteArtist);

export default router;
