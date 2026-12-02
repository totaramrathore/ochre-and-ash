import { useEffect, useState } from "react";
import ResponsiveImage from "./ResponsiveImage.jsx";

const DEFAULT_INTERVAL_MS = 6000;

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

// Renders a stack of absolutely-positioned slides (image or video) crossfading
// on a timer. Parent is responsible for any tint/overlay and for the
// fallback background shown when `slides` is empty — this component renders
// nothing in that case, so the parent's own background simply shows through.
//
// Performance note: every slide is stacked at inset-0 the whole time (only
// `opacity` changes) so the crossfade has no layout cost. That used to mean
// every slide's <img>/<video src> was in the DOM from the first render —
// `loading="lazy"` on the later ones did NOT help, because the browser's
// lazy-load heuristic is based on viewport intersection, and an
// absolutely-positioned element stacked at inset-0 intersects the viewport
// regardless of its opacity. The result (confirmed with a real Lighthouse
// run): all slides — each several MB — started downloading simultaneously
// on page load, which is what was driving FCP/LCP/TBT into the tens of
// seconds. Fixed by only ever mounting the active slide plus the next one
// in rotation (so the upcoming crossfade has time to preload); slides
// further out are not mounted — no src, no request — until their turn is
// about to come up.
export default function HeroBackground({ slides, intervalMs = DEFAULT_INTERVAL_MS, className = "" }) {
  const [index, setIndex] = useState(0);
  // Clamped rather than reset via effect: if the slide list shrinks (or is
  // still loading), this stays a valid index into whatever is currently
  // there without needing to synchronize state in response to a prop change.
  const activeIndex = slides.length ? index % slides.length : 0;
  const nextIndex = slides.length > 1 ? (activeIndex + 1) % slides.length : activeIndex;

  useEffect(() => {
    if (slides.length < 2 || prefersReducedMotion()) return undefined;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [slides, intervalMs]);

  if (slides.length === 0) return null;

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {slides.map((slide, i) => {
        const isActive = i === activeIndex;
        // Mount real media only for the visible slide and the one coming up
        // next, so at most two slides are ever being fetched at once no
        // matter how many the admin has configured.
        const isMounted = isActive || i === nextIndex;
        return (
          <div
            key={slide.id}
            className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
            style={{ opacity: isActive ? 1 : 0 }}
          >
            {!isMounted ? null : slide.type === "VIDEO" ? (
              <video
                src={slide.url}
                className="h-full w-full object-cover"
                autoPlay={isActive}
                muted
                loop
                playsInline
                preload={isActive ? "auto" : "metadata"}
              />
            ) : (
              <ResponsiveImage
                src={slide.url}
                alt=""
                className="h-full w-full object-cover"
                sizes="100vw"
                priority={i === 0}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
