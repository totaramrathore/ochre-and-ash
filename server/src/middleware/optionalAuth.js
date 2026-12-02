import { verifyToken } from "../utils/auth.js";

// Used on public endpoints that show extra (unpublished) content to logged-in
// staff. Unlike requireAuth, a missing/invalid token is not an error here —
// it just means the request is treated as anonymous.
export function optionalAuth(req, _res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme === "Bearer" && token) {
    try {
      const payload = verifyToken(token);
      req.user = { id: payload.sub, role: payload.role, email: payload.email, name: payload.name };
    } catch {
      // ignore invalid token on optional routes
    }
  }
  return next();
}
