import { Router } from "express";
import { getDashboardStats } from "../controllers/dashboardController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

router.get("/stats", requireAuth, requireRole("ADMIN", "EDITOR"), getDashboardStats);

export default router;
