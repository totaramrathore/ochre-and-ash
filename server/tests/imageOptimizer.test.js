import { describe, it, expect, beforeAll, afterAll } from "vitest";
import path from "node:path";
import fs from "node:fs/promises";
import sharp from "sharp";
import { generateDerivatives, getManifest, isOptimizableFile, RESPONSIVE_WIDTHS } from "../src/services/imageOptimizer.js";

const UPLOAD_DIR = path.resolve("uploads");
// A name unlikely to collide with anything a real upload or another test
// run would produce, and easy to recognize (and fully clean up) afterward.
const FIXTURE_NAME = "__test-fixture-imageOptimizer__.jpg";
const FIXTURE_PATH = path.join(UPLOAD_DIR, FIXTURE_NAME);
const FIXTURE_WIDTH = 300; // deliberately smaller than every entry in RESPONSIVE_WIDTHS

describe("isOptimizableFile", () => {
  it("accepts raster image extensions and rejects everything else", () => {
    expect(isOptimizableFile("photo.jpg")).toBe(true);
    expect(isOptimizableFile("photo.JPEG")).toBe(true);
    expect(isOptimizableFile("photo.png")).toBe(true);
    expect(isOptimizableFile("photo.webp")).toBe(true);
    expect(isOptimizableFile("clip.mp4")).toBe(false);
    expect(isOptimizableFile("icon.svg")).toBe(false);
  });
});

describe("generateDerivatives", () => {
  beforeAll(async () => {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    // A tiny synthetic JPEG — real pixels, not a copy of anything, so this
    // test has no dependency on any particular uploaded asset existing.
    await sharp({
      create: { width: FIXTURE_WIDTH, height: 200, channels: 3, background: { r: 120, g: 90, b: 40 } },
    })
      .jpeg()
      .toFile(FIXTURE_PATH);
  });

  afterAll(async () => {
    await fs.rm(FIXTURE_PATH, { force: true });
    await fs.rm(path.join(UPLOAD_DIR, "optimized", "__test-fixture-imageOptimizer__"), {
      recursive: true,
      force: true,
    });
    // Drop this fixture's own entry so repeat test runs don't accumulate
    // stale rows in the shared manifest; every other image's entry is left
    // untouched.
    const manifestPath = path.join(UPLOAD_DIR, "optimized", "manifest.json");
    try {
      const manifest = JSON.parse(await fs.readFile(manifestPath, "utf-8"));
      delete manifest[FIXTURE_NAME];
      await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2));
    } catch {
      // no manifest yet — nothing to clean up
    }
  });

  it("writes a WebP and a JPEG derivative for every configured width, never upscaling past the original", async () => {
    const entry = await generateDerivatives(FIXTURE_NAME);

    expect(entry.originalWidth).toBe(FIXTURE_WIDTH);
    expect(entry.variants).toHaveLength(RESPONSIVE_WIDTHS.length);

    for (const variant of entry.variants) {
      // Every nominal width clamps down to the fixture's actual (smaller) width.
      expect(variant.actualWidth).toBe(FIXTURE_WIDTH);
      expect(variant.webpBytes).toBeGreaterThan(0);
      expect(variant.jpegBytes).toBeGreaterThan(0);

      const webpPath = path.join(UPLOAD_DIR, "optimized", "__test-fixture-imageOptimizer__", `${variant.nominalWidth}.webp`);
      const jpegPath = path.join(UPLOAD_DIR, "optimized", "__test-fixture-imageOptimizer__", `${variant.nominalWidth}.jpg`);
      await expect(fs.stat(webpPath)).resolves.toBeDefined();
      await expect(fs.stat(jpegPath)).resolves.toBeDefined();

      const meta = await sharp(webpPath).metadata();
      expect(meta.width).toBe(FIXTURE_WIDTH);
    }
  });

  it("never touches the original file", async () => {
    const before = await fs.stat(FIXTURE_PATH);
    await generateDerivatives(FIXTURE_NAME);
    const after = await fs.stat(FIXTURE_PATH);
    expect(after.size).toBe(before.size);
    expect(after.mtimeMs).toBeGreaterThanOrEqual(before.mtimeMs);
  });

  it("records the result in the shared manifest", async () => {
    await generateDerivatives(FIXTURE_NAME);
    const manifest = await getManifest();
    expect(manifest[FIXTURE_NAME]).toBeDefined();
    expect(manifest[FIXTURE_NAME].variants).toHaveLength(RESPONSIVE_WIDTHS.length);
  });

  it("does not generate AVIF by default, but does when explicitly requested", async () => {
    const withoutAvif = await generateDerivatives(FIXTURE_NAME);
    expect(withoutAvif.variants.every((v) => v.avifBytes === undefined)).toBe(true);

    const withAvif = await generateDerivatives(FIXTURE_NAME, { avif: true });
    expect(withAvif.variants.every((v) => typeof v.avifBytes === "number" && v.avifBytes > 0)).toBe(true);
  });
});
