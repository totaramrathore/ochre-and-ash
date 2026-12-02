import { Router } from "express";
import {
  listBlogPosts,
  getBlogPostBySlug,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} from "../controllers/blogController.js";
import { validate } from "../middleware/validate.js";
import { createBlogPostSchema, updateBlogPostSchema, listBlogQuerySchema } from "../validators/blogValidators.js";
import { idParamSchema, slugParamSchema } from "../validators/artworkValidators.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { optionalAuth } from "../middleware/optionalAuth.js";

const router = Router();

router.get("/", optionalAuth, validate(listBlogQuerySchema), listBlogPosts);
router.get("/:slug", optionalAuth, validate(slugParamSchema), getBlogPostBySlug);

router.post("/", requireAuth, requireRole("ADMIN", "EDITOR"), validate(createBlogPostSchema), createBlogPost);
router.patch(
  "/:id",
  requireAuth,
  requireRole("ADMIN", "EDITOR"),
  validate({ ...idParamSchema, ...updateBlogPostSchema }),
  updateBlogPost
);
router.delete("/:id", requireAuth, requireRole("ADMIN", "EDITOR"), validate(idParamSchema), deleteBlogPost);

export default router;
