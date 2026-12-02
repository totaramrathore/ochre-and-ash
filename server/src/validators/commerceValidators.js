import { z } from "zod";

export const addCartItemSchema = {
  body: z.object({
    artworkId: z.string().uuid(),
    quantity: z.coerce.number().int().min(1).max(20).default(1),
  }),
};

export const updateCartItemSchema = {
  params: z.object({ id: z.string().uuid() }),
  body: z.object({ quantity: z.coerce.number().int().min(1).max(20) }),
};

export const cartItemIdSchema = {
  params: z.object({ id: z.string().uuid() }),
};

export const checkoutSchema = {
  body: z.object({
    customerName: z.string().trim().min(2, "Enter your full name.").max(100),
    customerEmail: z.string().trim().email("Enter a valid email address.").max(200),
    customerPhone: z.string().trim().min(6, "Enter a valid phone number.").max(30),
    shippingAddress: z.string().trim().min(5, "Enter your street address.").max(300),
    shippingCity: z.string().trim().min(2, "Enter your city.").max(100),
    shippingPostalCode: z.string().trim().min(2, "Enter your postal code.").max(20),
    shippingCountry: z.string().trim().min(2, "Enter your country.").max(100),
    notes: z.string().trim().max(500).optional().nullable(),
    // Payment is cash-on-delivery only; the field exists so the API contract
    // is explicit rather than implied.
    paymentMethod: z.literal("COD").default("COD"),
  }),
};

export const ORDER_STATUS_VALUES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED", "CANCELLED"];

export const orderIdSchema = {
  params: z.object({ id: z.string().uuid() }),
};

export const listOrdersQuerySchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    pageSize: z.coerce.number().int().min(1).max(50).default(20),
    status: z.enum(ORDER_STATUS_VALUES).optional(),
    search: z.string().trim().max(120).optional(),
  }),
};

export const updateOrderStatusSchema = {
  params: z.object({ id: z.string().uuid() }),
  body: z.object({ status: z.enum(ORDER_STATUS_VALUES) }),
};
