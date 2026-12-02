import { Router } from "express";
import { uploadMiddleware, uploadMediaMiddleware, handleUpload } from "../controllers/uploadController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.post("/", requireAuth, requireRole("ADMIN", "EDITOR"), uploadMiddleware, handleUpload);
// Wider allow-list (adds MP4/WebM) and a larger size cap, for hero background
// media specifically. See uploadController.js for why this isn't the default.
router.post("/media", requireAuth, requireRole("ADMIN", "EDITOR"), uploadMediaMiddleware, handleUpload);

export default router;
