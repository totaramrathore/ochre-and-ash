import express from "express";
import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import { env } from "./config/env.js";
import { notFoundHandler, errorHandler } from "./middleware/errorHandler.js";

import authRoutes from "./routes/authRoutes.js";
import artistRoutes from "./routes/artistRoutes.js";
import artworkRoutes from "./routes/artworkRoutes.js";
import collectionRoutes from "./routes/collectionRoutes.js";
import offeringRoutes from "./routes/offeringRoutes.js";
import blogRoutes from "./routes/blogRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import testimonialRoutes from "./routes/testimonialRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import blobUploadRoutes from "./routes/blobUploadRoutes.js";
import uploadRoutes from "./routes/uploadRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import heroMediaRoutes from "./routes/heroMediaRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import adminOrderRoutes from "./routes/adminOrderRoutes.js";
import { getSitemap, getRobotsTxt } from "./controllers/sitemapController.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  // Images are embedded by the SPA, which may be served from a different origin.
  app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(
    cors({
      origin: env.CLIENT_URL.split(",").map((o) => o.trim().replace(/\/$/, "")).filter(Boolean),
      credentials: true,
    })
  );
  app.use(compression());
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  if (!env.isTest) {
    app.use(morgan(env.isProd ? "combined" : "dev"));
  }

  // General API rate limit as defense-in-depth on top of per-route limiters.
  app.use(
    "/api",
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 300,
      standardHeaders: true,
      legacyHeaders: false,
    })
  );

  // Uploaded images are served statically; nothing here executes as code
  // because uploads are restricted to image MIME types at write time.
  // Filenames are server-generated UUIDs that are never reused or mutated
  // in place (a re-upload always gets a new name), so it's safe to mark
  // every response immutable and cache it for a year — the browser never
  // needs to revalidate a file whose content literally cannot change.
  app.use(
    "/uploads",
    express.static(env.UPLOADS_DIR, {
      maxAge: "365d",
      immutable: true,
      setHeaders: (res) => res.setHeader("Cache-Control", "public, max-age=31536000, immutable"),
    })
  );

  app.get("/sitemap.xml", getSitemap);
  app.get("/robots.txt", getRobotsTxt);

  app.get("/api/health", (req, res) => res.json({ success: true, data: { status: "ok" } }));

  app.use("/api/auth", authRoutes);
  app.use("/api/artists", artistRoutes);
  app.use("/api/artworks", artworkRoutes);
  app.use("/api/collections", collectionRoutes);
  app.use("/api/offerings", offeringRoutes);
  app.use("/api/blog", blogRoutes);
  app.use("/api/categories", categoryRoutes);
  app.use("/api/testimonials", testimonialRoutes);
  app.use("/api/contact", contactRoutes);
  app.use("/api/uploads/blob", blobUploadRoutes);
  if (!process.env.VERCEL) {
    app.use("/api/uploads", uploadRoutes);
  }
  app.use("/api/cart", cartRoutes);
  app.use("/api/orders", orderRoutes);
  app.use("/api/admin/orders", adminOrderRoutes);
  app.use("/api/admin", dashboardRoutes);
  app.use("/api/hero-media", heroMediaRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();

export default app;
