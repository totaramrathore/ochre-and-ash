#!/usr/bin/env node
// Batch-generates responsive derivatives for every image currently sitting
// in uploads/ that doesn't have up-to-date ones yet (or all of them, with
// --force). This is what makes the pipeline reusable: run it once to
// backfill images that existed before this pipeline did, or any time after
// restoring uploads/ from a backup, without needing to re-upload anything
// through the admin UI.
//
// Usage:
//   node src/scripts/optimizeImages.js           # backfill anything missing/stale
//   node src/scripts/optimizeImages.js --force   # regenerate everything
//   node src/scripts/optimizeImages.js --avif    # also emit AVIF (slow — see imageOptimizer.js)
import path from "node:path";
import fs from "node:fs/promises";
import { generateDerivatives, getManifest, isOptimizableFile } from "../services/imageOptimizer.js";
import { env } from "../config/env.js";

const UPLOAD_DIR = env.UPLOADS_DIR;

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const avif = args.includes("--avif");

  const entries = await fs.readdir(UPLOAD_DIR, { withFileTypes: true });
  const files = entries
    .filter((e) => e.isFile() && isOptimizableFile(e.name))
    .map((e) => e.name);

  if (files.length === 0) {
    console.log("No optimizable images found in uploads/.");
    return;
  }

  const manifest = await getManifest();
  let processed = 0;
  let skipped = 0;
  let totalOriginalBytes = 0;
  let totalOptimizedBytes = 0;
  const started = Date.now();

  for (const filename of files) {
    const stat = await fs.stat(path.join(UPLOAD_DIR, filename));
    const existing = manifest[filename];
    const upToDate = existing && existing.originalBytes === stat.size;

    if (upToDate && !force) {
      skipped += 1;
      continue;
    }

    process.stdout.write(`Optimizing ${filename}... `);
    const t0 = Date.now();
    const entry = await generateDerivatives(filename, { avif });
    const optimizedBytes = entry.variants.reduce((sum, v) => sum + v.webpBytes, 0);
    totalOriginalBytes += entry.originalBytes;
    totalOptimizedBytes += optimizedBytes;
    processed += 1;
    console.log(`done in ${Date.now() - t0}ms`);
  }

  console.log();
  console.log(`Processed ${processed} image(s), skipped ${skipped} already up to date.`);
  if (processed > 0) {
    const reduction = (1 - totalOptimizedBytes / totalOriginalBytes) * 100;
    console.log(
      `Originals: ${(totalOriginalBytes / 1024 / 1024).toFixed(2)} MB ` +
        `-> largest WebP tier per image sums to ${(totalOptimizedBytes / 1024 / 1024).toFixed(2)} MB ` +
        `(${reduction.toFixed(1)}% smaller, that single tier alone).`
    );
  }
  console.log(`Finished in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
}

main().catch((err) => {
  console.error("Image optimization failed:", err);
  process.exitCode = 1;
});
