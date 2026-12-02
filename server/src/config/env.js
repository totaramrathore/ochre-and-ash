import "dotenv/config";
import path from "node:path";

function required(name, fallback) {
  // A blank value (e.g. copied from .env.example) counts as missing.
  const raw = process.env[name];
  const value = raw && raw.trim() !== "" ? raw : fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT) || 5000,
  DATABASE_URL: required("DATABASE_URL", "file:./dev.db"),
  DATABASE_AUTH_TOKEN: process.env.DATABASE_AUTH_TOKEN || "",
  // Production must set a real secret. In development/test a blank secret falls back to a
  // clearly-labelled dev-only key so `cp .env.example .env` just works.
  JWT_SECRET: required(
    "JWT_SECRET",
    process.env.NODE_ENV === "production" ? undefined : "dev-only-insecure-secret-change-me-0123456789"
  ),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  // One origin, or several separated by commas, allowed to call the API directly (CORS).
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
  // Where uploaded images live. Point at a persistent disk/volume in production.
  UPLOADS_DIR: path.resolve(process.env.UPLOADS_DIR || "uploads"),
  // Public origin used to build absolute URLs in the sitemap. Defaults to CLIENT_URL.
  SITE_URL: (process.env.SITE_URL || process.env.CLIENT_URL || "http://localhost:5173").replace(/\/$/, ""),
  isProd: process.env.NODE_ENV === "production",
  isTest: process.env.NODE_ENV === "test",
};

if (env.isProd && env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be at least 32 characters in production.");
}

if (!env.isProd && !env.isTest && env.JWT_SECRET.startsWith("dev-only-insecure")) {
  console.warn("[env] JWT_SECRET is not set - using an insecure development default. Set one in server/.env (openssl rand -hex 32).");
}
