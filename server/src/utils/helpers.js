import slugify from "slugify";
import { randomUUID } from "crypto";

export function newId() {
  return randomUUID();
}

export function toSlug(text) {
  return slugify(text, { lower: true, strict: true, trim: true });
}

// Appends -2, -3, ... until `exists(candidate)` returns false.
export async function uniqueSlug(base, exists) {
  const root = toSlug(base) || "item";
  let candidate = root;
  let suffix = 2;
  while (await exists(candidate)) {
    candidate = `${root}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export function paginationMeta({ page, pageSize, total }) {
  return {
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}
