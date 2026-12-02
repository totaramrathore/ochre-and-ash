import { describe, it, expect, vi, beforeEach } from "vitest";
import { waitFor } from "@testing-library/react";
import IntroSection from "../IntroSection.jsx";
import { renderWithProviders } from "../../../test/utils.jsx";
import { api } from "../../../lib/api.js";

vi.mock("../../../lib/api.js", async () => {
  const actual = await vi.importActual("../../../lib/api.js");
  return { ...actual, api: { get: vi.fn() } };
});

beforeEach(() => vi.clearAllMocks());

describe("IntroSection", () => {
  it("falls back to the decorative gradient panels when no images are configured", async () => {
    api.get.mockResolvedValue({ data: [] });
    const { container } = renderWithProviders(<IntroSection />);
    await waitFor(() => expect(api.get).toHaveBeenCalled());
    expect(container.querySelectorAll("img, video")).toHaveLength(0);
    expect(container.querySelectorAll(".aspect-3\\/4")).toHaveLength(2);
  });

  it("renders an admin-configured image in the first panel and keeps the fallback in the second", async () => {
    api.get.mockResolvedValue({ data: [{ id: "1", type: "IMAGE", url: "https://example.com/a.jpg" }] });
    const { container } = renderWithProviders(<IntroSection />);
    const img = await waitFor(() => {
      const el = container.querySelector("img");
      if (!el) throw new Error("not yet rendered");
      return el;
    });
    expect(img).toHaveAttribute("src", "https://example.com/a.jpg");
    expect(container.querySelectorAll("img, video")).toHaveLength(1);
  });

  it("renders a video in a panel when its slide type is VIDEO", async () => {
    api.get.mockResolvedValue({
      data: [
        { id: "1", type: "IMAGE", url: "https://example.com/a.jpg" },
        { id: "2", type: "VIDEO", url: "https://example.com/clip.mp4" },
      ],
    });
    const { container } = renderWithProviders(<IntroSection />);
    const video = await waitFor(() => {
      const el = container.querySelector("video");
      if (!el) throw new Error("not yet rendered");
      return el;
    });
    expect(video).toHaveAttribute("src", "https://example.com/clip.mp4");
    expect(video.muted).toBe(true);
  });

  it("fetches the home_intro page key without a staff auth token", () => {
    api.get.mockResolvedValue({ data: [] });
    renderWithProviders(<IntroSection />);
    expect(api.get).toHaveBeenCalledWith("/hero-media?page=home_intro", { auth: false });
  });

  it("uses only the first two slides when more are configured", async () => {
    api.get.mockResolvedValue({
      data: [
        { id: "1", type: "IMAGE", url: "https://example.com/a.jpg" },
        { id: "2", type: "IMAGE", url: "https://example.com/b.jpg" },
        { id: "3", type: "IMAGE", url: "https://example.com/c.jpg" },
      ],
    });
    const { container } = renderWithProviders(<IntroSection />);
    await waitFor(() => expect(container.querySelectorAll("img")).toHaveLength(2));
    const srcs = [...container.querySelectorAll("img")].map((img) => img.getAttribute("src"));
    expect(srcs).toEqual(["https://example.com/a.jpg", "https://example.com/b.jpg"]);
  });
});
