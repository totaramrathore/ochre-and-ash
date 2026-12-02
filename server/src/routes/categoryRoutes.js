import { Router } from "express";
import { listCategories, createCategory, deleteCategory } from "../controllers/categoryController.js";
import { validate } from "../middleware/validate.js";
import { createCategorySchema } from "../validators/miscValidators.js";
import { idParamSchema } from "../validators/artworkValidators.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/", listCategories);
router.post("/", requireAuth, requireRole("ADMIN", "EDITOR"), validate(createCategorySchema), createCategory);
router.delete("/:id", requireAuth, requireRole("ADMIN"), validate(idParamSchema), deleteCategory);

export default router;
