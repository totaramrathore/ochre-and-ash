import multer from "multer";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { ApiError } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { created } from "../utils/apiResponse.js";
import { generateDerivatives, isOptimizableFile } from "../services/imageOptimizer.js";
import { env } from "../config/env.js";

const UPLOAD_DIR = env.UPLOADS_DIR;
// Vercel serverless functions have a read-only filesystem.
// Production uploads use Vercel Blob instead of this disk storage.
if (!process.env.VERCEL && !fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const ALLOWED_MIME_TO_EXT = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

// Hero backgrounds also accept short video clips, and are naturally larger
// files than a photo — kept as a separate, larger-limit endpoint rather than
// raising the limit for every image upload in the app (artwork photos,
// artist portraits, etc. have no reason to need 40MB).
const ALLOWED_MEDIA_MIME_TO_EXT = {
  ...ALLOWED_MIME_TO_EXT,
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};

function makeStorage(allowedMap) {
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
    filename: (_req, file, cb) => {
      // Never trust the client-provided filename — generate our own and derive
      // the extension only from the verified MIME type, not the original name.
      const ext = allowedMap[file.mimetype];
      cb(null, `${randomUUID()}${ext}`);
    },
  });
}

function makeFileFilter(allowedMap, message) {
  return (_req, file, cb) => {
    if (!allowedMap[file.mimetype]) return cb(ApiError.badRequest(message));
    return cb(null, true);
  };
}

export const uploadMiddleware = multer({
  storage: makeStorage(ALLOWED_MIME_TO_EXT),
  fileFilter: makeFileFilter(ALLOWED_MIME_TO_EXT, "Only JPEG, PNG, and WebP images are allowed."),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 }, // 5MB max, one file per request
}).single("image");

export const uploadMediaMiddleware = multer({
  storage: makeStorage(ALLOWED_MEDIA_MIME_TO_EXT),
  fileFilter: makeFileFilter(ALLOWED_MEDIA_MIME_TO_EXT, "Only JPEG, PNG, WebP images or MP4/WebM video are allowed."),
  limits: { fileSize: 40 * 1024 * 1024, files: 1 }, // 40MB max — see note above
}).single("image");

export const handleUpload = asyncHandler(async (req, res) => {
  if (!req.file) throw ApiError.badRequest("No image file was provided.");

  // Generate responsive WebP/JPEG derivatives before responding, so the URL
  // handed back is immediately safe to render through <ResponsiveImage> —
  // no race where the page requests a derivative that doesn't exist yet.
  // Video uploads (hero backgrounds) and non-raster files are left as-is;
  // this is a static-image pipeline only. A failure here never fails the
  // upload itself — the original is already saved and usable on its own,
  // just without responsive variants until the next optimize:images run.
  if (isOptimizableFile(req.file.filename)) {
    try {
      await generateDerivatives(req.file.filename);
    } catch (err) {
      console.error(`Image derivative generation failed for ${req.file.filename}:`, err.message);
    }
  }

  return created(res, {
    url: `/uploads/${req.file.filename}`,
    size: req.file.size,
    mimeType: req.file.mimetype,
  });
});
