import { Router } from "express";
import {
  adminListOrders,
  adminGetOrder,
  adminUpdateOrderStatus,
  adminDeleteOrder,
} from "../controllers/orderController.js";
import { validate } from "../middleware/validate.js";
import { listOrdersQuerySchema, orderIdSchema, updateOrderStatusSchema } from "../validators/commerceValidators.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
// Order management is ADMIN-only (EDITORs manage content, not customer orders).
router.use(requireAuth, requireRole("ADMIN"));

router.get("/", validate(listOrdersQuerySchema), adminListOrders);
router.get("/:id", validate(orderIdSchema), adminGetOrder);
router.patch("/:id/status", validate(updateOrderStatusSchema), adminUpdateOrderStatus);
router.delete("/:id", validate(orderIdSchema), adminDeleteOrder);

export default router;
