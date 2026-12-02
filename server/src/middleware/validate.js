import { ApiError } from "../utils/apiResponse.js";

// Validates req.body / req.query / req.params against Zod schemas and
// replaces them with the parsed (coerced, trimmed) values. This is the real
// security boundary for input — frontend validation is UX only.
export function validate(schemas) {
  return (req, res, next) => {
    try {
      if (schemas.body) req.body = schemas.body.parse(req.body);
      if (schemas.query) req.query = schemas.query.parse(req.query);
      if (schemas.params) req.params = schemas.params.parse(req.params);
      return next();
    } catch (err) {
      if (err.issues) {
        const details = err.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
        return next(ApiError.validation(details));
      }
      return next(err);
    }
  };
}
