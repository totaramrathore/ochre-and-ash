import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import ResponsiveImage from "../ResponsiveImage.jsx";

describe("ResponsiveImage", () => {
  it("renders a plain <img> for a URL the optimization pipeline doesn't own (no <picture>, no crash)", () => {
    const { container } = render(<ResponsiveImage src="https://example.com/photo.jpg" alt="A photo" />);
    expect(container.querySelector("picture")).toBeNull();
    const img = container.querySelector("img");
    expect(img).toHaveAttribute("src", "https://example.com/photo.jpg");
    expect(img).toHaveAttribute("loading", "lazy");
  });

  it("renders a plain <img> for a seeded data: URI placeholder", () => {
    const { container } = render(<ResponsiveImage src="data:image/svg+xml;base64,abc123" alt="" />);
    expect(container.querySelector("picture")).toBeNull();
    expect(container.querySelector("img")).toHaveAttribute("src", "data:image/svg+xml;base64,abc123");
  });

  it("builds a <picture> with WebP and JPEG srcset candidates for our own upload URLs", () => {
    const { container } = render(<ResponsiveImage src="/uploads/a1b2c3.jpg" alt="Art" sizes="50vw" />);
    const picture = container.querySelector("picture");
    expect(picture).not.toBeNull();

    const webpSource = picture.querySelector('source[type="image/webp"]');
    const jpegSource = picture.querySelector('source[type="image/jpeg"]');
    expect(webpSource).toHaveAttribute("sizes", "50vw");
    expect(webpSource.getAttribute("srcset")).toContain("/uploads/optimized/a1b2c3/480.webp 480w");
    expect(webpSource.getAttribute("srcset")).toContain("/uploads/optimized/a1b2c3/1920.webp 1920w");
    expect(jpegSource.getAttribute("srcset")).toContain("/uploads/optimized/a1b2c3/1920.jpg 1920w");

    // The <img> fallback still points at the original — correct even if an
    // image was uploaded before the pipeline existed and never backfilled.
    const img = picture.querySelector("img");
    expect(img).toHaveAttribute("src", "/uploads/a1b2c3.jpg");
  });

  it("marks a priority image eager with high fetch priority, skipping lazy-loading", () => {
    const { container } = render(<ResponsiveImage src="/uploads/hero.png" alt="" priority />);
    const img = container.querySelector("img");
    expect(img).toHaveAttribute("loading", "eager");
    expect(img).toHaveAttribute("fetchpriority", "high");
  });

  it("renders nothing when src is missing, instead of a broken <img>", () => {
    const { container } = render(<ResponsiveImage src={null} alt="" />);
    expect(container).toBeEmptyDOMElement();
  });
});
