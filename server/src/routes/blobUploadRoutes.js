import { Router } from "express";
import { handleUpload } from "@vercel/blob/client";
import { verifyToken } from "../utils/auth.js";

const router = Router();

function authorizeUpload(clientPayload) {
  let token;

  try {
    token = JSON.parse(clientPayload || "{}")?.token;
  } catch {
    throw new Error("Invalid upload authorization payload.");
  }

  if (!token) throw new Error("Authentication is required for uploads.");

  const payload = verifyToken(token);

  if (!["ADMIN", "EDITOR"].includes(payload.role)) {
    throw new Error("Only ADMIN or EDITOR accounts can upload files.");
  }
}

function createUploadHandler({ allowedContentTypes, maximumSizeInBytes }) {
  return async (req, res, next) => {
    try {
      const response = await handleUpload({
        body: req.body,
        request: req,

        onBeforeGenerateToken: async (_pathname, clientPayload) => {
          authorizeUpload(clientPayload);

          return {
            allowedContentTypes,
            maximumSizeInBytes,
            addRandomSuffix: true,
          };
        },

        // Vercel calls this after the upload. The user's JWT is not
        // required here because authorization happened before token issuance.
        onUploadCompleted: async () => {},
      });

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}

router.post(
  "/image",
  createUploadHandler({
    allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
    maximumSizeInBytes: 5 * 1024 * 1024,
  })
);

router.post(
  "/media",
  createUploadHandler({
    allowedContentTypes: [
      "image/jpeg",
      "image/png",
      "image/webp",
      "video/mp4",
      "video/webm",
    ],
    maximumSizeInBytes: 40 * 1024 * 1024,
  })
);

export default router;
