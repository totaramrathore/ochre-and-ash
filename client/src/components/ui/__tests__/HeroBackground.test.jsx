import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, act } from "@testing-library/react";
import HeroBackground from "../HeroBackground.jsx";

const image = { id: "1", type: "IMAGE", url: "https://example.com/1.jpg" };
const image2 = { id: "2", type: "IMAGE", url: "https://example.com/2.jpg" };
const image3 = { id: "3", type: "IMAGE", url: "https://example.com/3.jpg" };
const video = { id: "3", type: "VIDEO", url: "https://example.com/clip.mp4" };

// Each slide is a crossfading wrapper div (which carries the opacity) around
// either an <img> or a <video>. The slide images are purely decorative
// (alt=""), so they intentionally have accessibility role "presentation",
// not "img" — everything here is queried via the DOM directly for that reason.
const wrappers = (container) => [...container.firstElementChild.children];
const opacityOf = (el) => el.style.opacity;

function mockMatchMedia(matches) {
  window.matchMedia = vi.fn().mockReturnValue({ matches });
}

beforeEach(() => {
  mockMatchMedia(false);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("HeroBackground", () => {
  it("renders nothing when there are no slides", () => {
    const { container } = render(<HeroBackground slides={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders a single image slide, fully visible, with decorative alt text", () => {
    const { container } = render(<HeroBackground slides={[image]} />);
    const [wrapper] = wrappers(container);
    const img = wrapper.querySelector("img");
    expect(img).toHaveAttribute("src", image.url);
    expect(img).toHaveAttribute("alt", "");
    expect(opacityOf(wrapper)).toBe("1");
  });

  it("renders a video slide as an autoplaying, muted, looping video", () => {
    const { container } = render(<HeroBackground slides={[video]} />);
    const videoEl = container.querySelector("video");
    expect(videoEl).toHaveAttribute("src", video.url);
    expect(videoEl).toHaveAttribute("autoplay");
    expect(videoEl).toHaveAttribute("loop");
    expect(videoEl.muted).toBe(true); // React sets `muted` as a DOM property, not a reflected attribute
  });

  it("crossfades to the next slide after the interval elapses", () => {
    vi.useFakeTimers();
    const { container } = render(<HeroBackground slides={[image, image2]} intervalMs={1000} />);
    const [first, second] = wrappers(container);

    expect(opacityOf(first)).toBe("1");
    expect(opacityOf(second)).toBe("0");

    act(() => vi.advanceTimersByTime(1000));

    expect(opacityOf(first)).toBe("0");
    expect(opacityOf(second)).toBe("1");
  });

  it("loops back to the first slide after the last", () => {
    vi.useFakeTimers();
    const { container } = render(<HeroBackground slides={[image, image2]} intervalMs={1000} />);
    act(() => vi.advanceTimersByTime(1000)); // -> slide 2
    act(() => vi.advanceTimersByTime(1000)); // -> back to slide 1
    expect(opacityOf(wrappers(container)[0])).toBe("1");
  });

  it("does not auto-rotate when the user prefers reduced motion", () => {
    mockMatchMedia(true);
    vi.useFakeTimers();
    const { container } = render(<HeroBackground slides={[image, image2]} intervalMs={1000} />);
    act(() => vi.advanceTimersByTime(5000));
    const [first, second] = wrappers(container);
    expect(opacityOf(first)).toBe("1");
    expect(opacityOf(second)).toBe("0");
  });

  it("mixes image and video slides in one rotation", () => {
    vi.useFakeTimers();
    const { container } = render(<HeroBackground slides={[image, video]} intervalMs={1000} />);
    const [first, second] = wrappers(container);
    expect(opacityOf(first)).toBe("1");
    expect(opacityOf(second)).toBe("0");
    act(() => vi.advanceTimersByTime(1000));
    expect(opacityOf(first)).toBe("0");
    expect(opacityOf(second)).toBe("1");
  });

  // Regression test for a real bug: every slide used to be mounted (and so
  // downloaded) from the first render, because `loading="lazy"` has no
  // effect on an element that already intersects the viewport — which an
  // absolutely-positioned, opacity-0 crossfade slide does. A real Lighthouse
  // run against 3 multi-MB hero images confirmed all 3 downloaded
  // immediately, which was a major contributor to the reported 17s TBT /
  // 173s LCP. Fixed by only ever mounting the active slide and the one
  // coming up next.
  it("only mounts the active slide and the next one in rotation, not every slide", () => {
    vi.useFakeTimers();
    const { container } = render(<HeroBackground slides={[image, image2, image3]} intervalMs={1000} />);
    const [w1, w2, w3] = wrappers(container);

    expect(w1.querySelector("img")).not.toBeNull();
    expect(w2.querySelector("img")).not.toBeNull();
    expect(w3.querySelector("img")).toBeNull(); // not mounted yet — not due up next

    act(() => vi.advanceTimersByTime(1000)); // -> active is now slide 2, next is slide 3
    const [w1b, w2b, w3b] = wrappers(container);
    expect(w2b.querySelector("img")).not.toBeNull();
    expect(w3b.querySelector("img")).not.toBeNull();
    expect(w1b.querySelector("img")).toBeNull(); // slide 1 no longer active or next — unmounted
  });

  it("clears the rotation timer on unmount", () => {
    vi.useFakeTimers();
    const clearSpy = vi.spyOn(global, "clearInterval");
    const { unmount } = render(<HeroBackground slides={[image, image2]} intervalMs={1000} />);
    unmount();
    expect(clearSpy).toHaveBeenCalled();
  });
});
