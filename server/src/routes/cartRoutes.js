import { Router } from "express";
import { getCart, addToCart, updateCartItem, removeCartItem, clearCart } from "../controllers/cartController.js";
import { validate } from "../middleware/validate.js";
import { addCartItemSchema, updateCartItemSchema, cartItemIdSchema } from "../validators/commerceValidators.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", getCart);
router.post("/items", validate(addCartItemSchema), addToCart);
router.patch("/items/:id", validate(updateCartItemSchema), updateCartItem);
router.delete("/items/:id", validate(cartItemIdSchema), removeCartItem);
router.delete("/", clearCart);

export default router;
