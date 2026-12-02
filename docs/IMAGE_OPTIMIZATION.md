# Image optimization — findings and design

## Root causes found (reproduced with real Lighthouse 13.5 + Chromium, simulated throttling)
1. **Every hero slide downloaded at once.** `HeroBackground` stacked all slides at `inset-0`
   and hid inactive ones with `opacity:0`. `loading="lazy"` does nothing for an element that
   intersects the viewport, so all N multi-MB slides loaded immediately. Fixed: only the active
   and next slide are mounted.
2. **Full-size originals served everywhere** (e.g. a 6240px, 3.99 MB JPEG rendered ~412px wide;
   Lighthouse estimated 8.2 MB of avoidable bytes). Fixed with the derivative pipeline.
3. **Late discovery of the LCP image** (client-rendered; needs JS + API call first). Mitigated by
   making it small, `fetchpriority="high"`, non-lazy. Full fix would need SSR/prerender (not done).
4. **Measuring the Vite dev server.** Unbundled ESM under throttling inflates FCP to ~32s
   regardless of image bytes. The production build is the meaningful target.

## Pipeline
`uploads/<name>.<ext>` -> `uploads/optimized/<name>/{480,768,1080,1600,1920}.{webp,jpg}`
(clamped to original width; never upscaled). mozjpeg q80 / WebP q82. Manifest:
`uploads/optimized/manifest.json` (original + per-variant byte sizes).

## Format decision (measured, 1920px, 6240px source)
| Format | Size | Encode time |
|---|---|---|
| Original JPEG | 3,997 KB | - |
| mozjpeg q80 | 218 KB | 0.8 s |
| WebP q82 | 170 KB | 1.1 s |
| AVIF q55 | 97 KB | 10.2 s |

AVIF is ~43% smaller than WebP but ~9x slower to encode; across 5 widths that is a minute per
upload in the request path. It is therefore opt-in (`--avif`) and not wired into `<picture>` by
default. Visual comparison was not performed on real artwork — review derivatives of your actual
work before relying on q82 for fine-detail pieces; raise `WEBP_OPTIONS.quality` if needed.
