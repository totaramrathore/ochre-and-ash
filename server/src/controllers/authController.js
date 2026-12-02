import { eq } from "drizzle-orm";
import { db } from "../db/client.js";
import { users } from "../db/schema.js";
import { newId } from "../utils/helpers.js";
import { hashPassword, verifyPassword, signToken } from "../utils/auth.js";
import { ApiError } from "../utils/apiResponse.js";
import { ok } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Public sign-up. Always creates a CUSTOMER — the role is never read from the
// request, so nobody can register themselves as staff.
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
  if (existing) throw ApiError.conflict("An account with this email already exists.");

  const id = newId();
  await db.insert(users).values({ id, name, email, passwordHash: await hashPassword(password), role: "CUSTOMER" });
  const user = { id, name, email, role: "CUSTOMER" };
  return res.status(201).json({ success: true, data: { token: signToken(user), user } });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const [user] = await db.select().from(users).where(eq(users.email, email.toLowerCase()));

  // Deliberately identical error for "no such user" and "wrong password" so
  // the endpoint never reveals which accounts exist (enumeration protection).
  if (!user || !user.isActive) throw ApiError.unauthorized("Invalid email or password.");

  const validPassword = await verifyPassword(password, user.passwordHash);
  if (!validPassword) throw ApiError.unauthorized("Invalid email or password.");

  const token = signToken(user);
  return ok(res, {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

export const me = asyncHandler(async (req, res) => {
  const [user] = await db.select().from(users).where(eq(users.id, req.user.id));
  if (!user) throw ApiError.notFound("User no longer exists.");
  return ok(res, { id: user.id, name: user.name, email: user.email, role: user.role });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const [user] = await db.select().from(users).where(eq(users.id, req.user.id));
  if (!user) throw ApiError.notFound("User no longer exists.");

  const validPassword = await verifyPassword(currentPassword, user.passwordHash);
  if (!validPassword) throw ApiError.badRequest("Current password is incorrect.");

  const passwordHash = await hashPassword(newPassword);
  await db.update(users).set({ passwordHash, updatedAt: new Date().toISOString() }).where(eq(users.id, user.id));

  return ok(res, { message: "Password updated successfully." });
});
