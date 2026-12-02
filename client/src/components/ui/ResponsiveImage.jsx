import { API_ORIGIN } from "../../lib/api.js";

// Fixed-width tiers the server's image pipeline always generates for every
// optimizable upload (see server/src/services/imageOptimizer.js). Kept in
// sync with RESPONSIVE_WIDTHS there — both sides need the same list, one in
// Node, one in the browser, so it isn't shared as a single import.
const RESPONSIVE_WIDTHS = [480, 768, 1080, 1600, 1920];

// Matches a file this app's own upload pipeline produced, e.g.
// "/uploads/3f1c2e9a-....jpg". Anything else (an external URL, a seeded
// data: URI placeholder, a relative path from an older import) is rendered
// as a plain <img> — we only build a srcset when we know derivatives exist.
const OWN_UPLOAD_PATTERN = /^\/uploads\/([^/]+)\.(jpe?g|png|webp)$/i;

function buildSources(src) {
  const match = src.match(OWN_UPLOAD_PATTERN);
  if (!match) return null;
  const [, base] = match;
  const dir = `${API_ORIGIN}/uploads/optimized/${base}`;
  return {
    webpSrcSet: RESPONSIVE_WIDTHS.map((w) => `${dir}/${w}.webp ${w}w`).join(", "),
    jpegSrcSet: RESPONSIVE_WIDTHS.map((w) => `${dir}/${w}.jpg ${w}w`).join(", "),
    // Original stays the ultimate fallback <img src> — correct even for an
    // image uploaded before the pipeline existed and not yet backfilled.
  };
}

/**
 * Drop-in replacement for <img> that serves a browser-appropriate,
 * correctly-sized WebP (falling back to an equally-sized optimized JPEG,
 * falling back to the original) instead of always shipping the full-size
 * original.
 *
 * @param {string} src - the original image URL as stored (e.g. from the DB)
 * @param {string} alt
 * @param {string} [sizes] - standard <img sizes> descriptor; defaults to a
 *   common card-width guess. Pass the real layout width whenever it's known
 *   to be different (e.g. "100vw" for a full-bleed hero).
 * @param {boolean} [priority] - true for the LCP image: skips lazy-loading
 *   and asks the browser to fetch it first.
 */
export default function ResponsiveImage({
  src,
  alt = "",
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority = false,
  className = "",
  ...rest
}) {
  if (!src) return null;
  const sources = buildSources(src);
  const resolvedSrc = src.startsWith("/uploads/")
    ? `${API_ORIGIN}${src}`
    : src;

  const imgProps = {
    src: resolvedSrc,
    alt,
    className,
    loading: priority ? "eager" : "lazy",
    decoding: priority ? "sync" : "async",
    ...(priority ? { fetchPriority: "high" } : {}),
    ...rest,
  };

  if (!sources) return <img {...imgProps} />;

  return (
    <picture>
      <source type="image/webp" srcSet={sources.webpSrcSet} sizes={sizes} />
      <source type="image/jpeg" srcSet={sources.jpegSrcSet} sizes={sizes} />
      <img {...imgProps} />
    </picture>
  );
}
