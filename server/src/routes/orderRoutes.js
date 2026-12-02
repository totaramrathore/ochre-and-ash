import { Router } from "express";
import { checkout, listMyOrders, getMyOrder, cancelMyOrder } from "../controllers/orderController.js";
import { validate } from "../middleware/validate.js";
import { checkoutSchema, orderIdSchema } from "../validators/commerceValidators.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.post("/", validate(checkoutSchema), checkout);
router.get("/", listMyOrders);
router.get("/:id", validate(orderIdSchema), getMyOrder);
router.post("/:id/cancel", validate(orderIdSchema), cancelMyOrder);

export default router;
