import { ApiError } from "../utils/apiResponse.js";
import { env } from "../config/env.js";

function hasDatabaseConstraint(error, constraint) {
  const visited = new Set();
  const pending = [error];

  while (pending.length) {
    const current = pending.pop();

    if (!current || typeof current !== "object" || visited.has(current)) {
      continue;
    }

    visited.add(current);

    if (
      current.code === constraint ||
      current.extendedCode === constraint
    ) {
      return true;
    }

    if (current.cause) pending.push(current.cause);
  }

  return false;
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: { code: "NOT_FOUND", message: `Route ${req.method} ${req.originalUrl} does not exist.` },
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      error: { code: err.code, message: err.message, details: err.details },
    });
  }

  if (hasDatabaseConstraint(err, "SQLITE_CONSTRAINT_UNIQUE")) {
    return res.status(409).json({
      success: false,
      error: { code: "CONFLICT", message: "A record with this value already exists." },
    });
  }

  // Foreign-key violations: either a referenced artist/category/collection
  // doesn't exist (on create/update), or a record is still referenced by
  // others (on delete). Either way it's a client-correctable conflict, not a
  // server fault, so it must never surface as a 500.
  if (hasDatabaseConstraint(err, "SQLITE_CONSTRAINT_FOREIGNKEY")) {
    return res.status(409).json({
      success: false,
      error: {
        code: "REFERENCE_CONFLICT",
        message: "This change refers to a record that doesn't exist, or the record is still in use by other content.",
      },
    });
  }

  // Multer file-upload errors
  if (err && err.name === "MulterError") {
    return res.status(400).json({
      success: false,
      error: { code: "UPLOAD_ERROR", message: err.message },
    });
  }

  // Unknown/unexpected error: log full detail server-side only, never to the client.
  console.error("[unhandled error]", err);
  return res.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_ERROR",
      message: "Something went wrong on our end. Please try again shortly.",
      ...(env.isProd ? {} : { debug: err.message }),
    },
  });
}
