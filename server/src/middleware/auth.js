import { verifyToken } from "../utils/auth.js";
import { ApiError } from "../utils/apiResponse.js";

// Verifies the bearer token and attaches the caller's identity to req.user.
// This is the real authorization boundary — the frontend hiding admin links
// is a UX nicety only, never a security control.
export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(ApiError.unauthorized("Missing or malformed Authorization header."));
  }

  try {
    const payload = verifyToken(token);
    req.user = { id: payload.sub, role: payload.role, email: payload.email, name: payload.name };
    return next();
  } catch {
    return next(ApiError.unauthorized("Invalid or expired session. Please log in again."));
  }
}

// Usage: requireRole("ADMIN") or requireRole("ADMIN", "EDITOR")
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(ApiError.unauthorized());
    if (!roles.includes(req.user.role)) {
      return next(ApiError.forbidden(`This action requires one of the following roles: ${roles.join(", ")}.`));
    }
    return next();
  };
}
