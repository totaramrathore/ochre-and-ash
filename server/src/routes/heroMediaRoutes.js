import { Router } from "express";
import {
  listHeroMedia,
  createHeroMediaItem,
  updateHeroMediaItem,
  deleteHeroMediaItem,
} from "../controllers/heroMediaController.js";
import { validate } from "../middleware/validate.js";
import {
  createHeroMediaSchema,
  updateHeroMediaSchema,
  listHeroMediaQuerySchema,
} from "../validators/heroMediaValidators.js";
import { idParamSchema } from "../validators/artworkValidators.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { optionalAuth } from "../middleware/optionalAuth.js";

const router = Router();

router.get("/", optionalAuth, validate(listHeroMediaQuerySchema), listHeroMedia);

router.post("/", requireAuth, requireRole("ADMIN", "EDITOR"), validate(createHeroMediaSchema), createHeroMediaItem);
router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN", "EDITOR"),
  validate({ ...idParamSchema, ...updateHeroMediaSchema }),
  updateHeroMediaItem
);
router.delete("/:id", requireAuth, requireRole("ADMIN"), validate(idParamSchema), deleteHeroMediaItem);

export default router;
