import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  createSubmission,
  listSubmissions,
  updateSubmissionStatus,
  deleteSubmission,
} from "../controllers/contactController.js";
import { validate } from "../middleware/validate.js";
import { createContactSubmissionSchema, updateSubmissionStatusSchema } from "../validators/miscValidators.js";
import { idParamSchema } from "../validators/artworkValidators.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

// Public contact form is a common spam/abuse target — throttle it separately.
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: { code: "RATE_LIMITED", message: "Too many submissions. Please try again later." } },
});

router.post("/", contactLimiter, validate(createContactSubmissionSchema), createSubmission);

router.get("/", requireAuth, requireRole("ADMIN", "EDITOR"), listSubmissions);
router.patch(
  "/:id/status",
  requireAuth,
  requireRole("ADMIN", "EDITOR"),
  validate({ ...idParamSchema, ...updateSubmissionStatusSchema }),
  updateSubmissionStatus
);
router.delete("/:id", requireAuth, requireRole("ADMIN"), validate(idParamSchema), deleteSubmission);

export default router;
