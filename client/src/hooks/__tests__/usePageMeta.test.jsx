import { describe, it, expect, beforeEach } from "vitest";
import { render } from "@testing-library/react";
import { usePageMeta } from "../usePageMeta.js";

function Page(props) {
  usePageMeta(props);
  return null;
}

const meta = (attr, key) => document.head.querySelector(`meta[${attr}="${key}"]`)?.getAttribute("content");

beforeEach(() => {
  document.head.innerHTML = "";
  document.title = "";
});

describe("usePageMeta", () => {
  it("sets the title with the site name, description, and Open Graph tags", () => {
    render(<Page title="Rhythm Study No. 3 by Idris Faulkner" description="An acrylic study." image="https://example.com/a.jpg" />);
    expect(document.title).toBe("Rhythm Study No. 3 by Idris Faulkner — Ochre & Ash");
    expect(meta("name", "description")).toBe("An acrylic study.");
    expect(meta("property", "og:title")).toBe("Rhythm Study No. 3 by Idris Faulkner — Ochre & Ash");
    expect(meta("property", "og:image")).toBe("https://example.com/a.jpg");
  });

  it("does not double-append the site name", () => {
    render(<Page title="Ochre & Ash — Fine Art Gallery" />);
    expect(document.title).toBe("Ochre & Ash — Fine Art Gallery");
  });

  it("sets a canonical link for the current path", () => {
    render(<Page title="Gallery" />);
    const canonical = document.head.querySelector('link[rel="canonical"]');
    expect(canonical.getAttribute("href")).toBe(`${window.location.origin}${window.location.pathname}`);
  });

  it("leaves existing metadata alone while data is still loading (falsy title)", () => {
    document.title = "Previous";
    render(<Page title={undefined} description="ignored" />);
    expect(document.title).toBe("Previous");
    expect(meta("name", "description")).toBeUndefined();
  });

  it("never publishes inline data: URIs as the Open Graph image", () => {
    render(<Page title="X" image="data:image/svg+xml;base64,AAAA" />);
    expect(meta("property", "og:image")).toBeUndefined();
  });

  it("adds JSON-LD structured data and removes it on unmount", () => {
    const { unmount } = render(<Page title="X" jsonLd={{ "@context": "https://schema.org", "@type": "VisualArtwork", name: "X" }} />);
    const script = document.head.querySelector('script[type="application/ld+json"]');
    expect(JSON.parse(script.text)).toMatchObject({ "@type": "VisualArtwork", name: "X" });
    unmount();
    expect(document.head.querySelector('script[type="application/ld+json"]')).toBeNull();
  });
});
