import path from "node:path";
import fs from "node:fs/promises";
import sharp from "sharp";
import { env } from "../config/env.js";

// Reproducible image-derivative pipeline.
//
// Given an uploaded original at uploads/<name>.<ext>, this generates a fixed
// set of responsive, modern-format derivatives at
//   uploads/optimized/<name>/<width>.webp
//   uploads/optimized/<name>/<width>.jpg
// for each width in RESPONSIVE_WIDTHS, clamped to the original's width (an
// image is never upscaled). The *set* of widths generated is always the
// same, so the frontend can build a <picture>/srcset purely from the
// original's URL without needing to look anything up — see
// client/src/components/ui/ResponsiveImage.jsx.
//
// Originals are never modified or deleted: every derivative is written
// alongside them under uploads/optimized/, so the source is always
// recoverable and derivatives can be regenerated (different widths, a
// future format) without any data loss.
export const RESPONSIVE_WIDTHS = [480, 768, 1080, 1600, 1920];

// WebP: ~95% smaller than the unoptimized originals in our own testing,
// visually lossless at this quality for photographic content, and supported
// by every browser Lighthouse/Baseline considers current. mozjpeg-encoded
// JPEG is generated alongside it as the universal fallback for the <img>
// tag inside <picture> (older browsers, crawlers, screenshot tools).
// AVIF was evaluated (see docs/IMAGE_OPTIMIZATION.md) and gives ~15-40%
// smaller files than WebP at equivalent quality, but took ~10s per
// width/image to encode on this project's hardware — multiple minutes for
// a single upload across 5 widths. That cost is fine for a one-off batch
// job an admin chooses to run (see scripts/optimizeImages.js --avif) but
// not for sitting in the request path of an ordinary image upload, so it
// is not part of the default pipeline.
const WEBP_OPTIONS = { quality: 82, effort: 4 };
const JPEG_OPTIONS = { quality: 80, mozjpeg: true };
const AVIF_OPTIONS = { quality: 55, effort: 4 };

const UPLOAD_DIR = env.UPLOADS_DIR;
const OPTIMIZED_DIR = path.join(UPLOAD_DIR, "optimized");
const MANIFEST_PATH = path.join(OPTIMIZED_DIR, "manifest.json");

const OPTIMIZABLE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export function isOptimizableFile(filename) {
  return OPTIMIZABLE_EXT.has(path.extname(filename).toLowerCase());
}

async function readManifest() {
  try {
    return JSON.parse(await fs.readFile(MANIFEST_PATH, "utf-8"));
  } catch {
    return {};
  }
}

async function writeManifest(manifest) {
  await fs.mkdir(OPTIMIZED_DIR, { recursive: true });
  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
}

/**
 * Generate (or regenerate) every responsive derivative for one uploaded
 * image. Safe to call more than once for the same file — it overwrites its
 * own prior derivatives, never the original.
 *
 * @param {string} filename - name of the file as stored under uploads/ (e.g. "a1b2c3.jpg")
 * @param {{ avif?: boolean }} [opts]
 * @returns {Promise<object>} the manifest entry recorded for this file
 */
export async function generateDerivatives(filename, opts = {}) {
  const srcPath = path.join(UPLOAD_DIR, filename);
  const base = path.parse(filename).name;
  const outDir = path.join(OPTIMIZED_DIR, base);
  await fs.mkdir(outDir, { recursive: true });

  const originalStat = await fs.stat(srcPath);
  const image = sharp(srcPath);
  const metadata = await image.metadata();
  const originalWidth = metadata.width || Math.max(...RESPONSIVE_WIDTHS);

  // Dedupe clamped widths (a small original can clamp several nominal
  // widths down to the same value) so we only encode each distinct size
  // once, but still write every nominal width's filename so the frontend's
  // fixed URL scheme keeps working. Distinct sizes are encoded in parallel —
  // libvips (sharp's underlying engine) releases the Node event loop while
  // it works, so this is a real wall-clock win, not just nicer-looking code.
  const distinctWidths = [...new Set(RESPONSIVE_WIDTHS.map((w) => Math.min(w, originalWidth)))];
  const encodedEntries = await Promise.all(
    distinctWidths.map(async (targetWidth) => {
      const resized = sharp(srcPath).resize({ width: targetWidth, withoutEnlargement: true });
      const [webp, jpeg, avif] = await Promise.all([
        resized.clone().webp(WEBP_OPTIONS).toBuffer(),
        resized.clone().jpeg(JPEG_OPTIONS).toBuffer(),
        opts.avif ? resized.clone().avif(AVIF_OPTIONS).toBuffer() : Promise.resolve(null),
      ]);
      return [targetWidth, { webp, jpeg, avif }];
    })
  );
  const encodedBySize = new Map(encodedEntries);

  const variants = [];
  for (const nominalWidth of RESPONSIVE_WIDTHS) {
    const targetWidth = Math.min(nominalWidth, originalWidth);
    const encoded = encodedBySize.get(targetWidth);

    const webpPath = path.join(outDir, `${nominalWidth}.webp`);
    const jpegPath = path.join(outDir, `${nominalWidth}.jpg`);
    await Promise.all([fs.writeFile(webpPath, encoded.webp), fs.writeFile(jpegPath, encoded.jpeg)]);
    const variant = {
      nominalWidth,
      actualWidth: targetWidth,
      webpBytes: encoded.webp.length,
      jpegBytes: encoded.jpeg.length,
    };
    if (encoded.avif) {
      const avifPath = path.join(outDir, `${nominalWidth}.avif`);
      await fs.writeFile(avifPath, encoded.avif);
      variant.avifBytes = encoded.avif.length;
    }
    variants.push(variant);
  }

  const entry = {
    originalBytes: originalStat.size,
    originalWidth,
    originalHeight: metadata.height || null,
    generatedAt: new Date().toISOString(),
    variants,
  };

  const manifest = await readManifest();
  manifest[filename] = entry;
  await writeManifest(manifest);

  return entry;
}

export async function getManifest() {
  return readManifest();
}
