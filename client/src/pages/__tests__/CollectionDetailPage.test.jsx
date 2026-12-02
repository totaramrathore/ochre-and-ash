import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen } from "@testing-library/react";
import { Routes, Route } from "react-router-dom";
import CollectionDetailPage from "../CollectionDetailPage.jsx";
import { renderWithProviders } from "../../test/utils.jsx";
import { api, ApiRequestError } from "../../lib/api.js";

vi.mock("../../lib/api.js", async () => {
  const actual = await vi.importActual("../../lib/api.js");
  return { ...actual, api: { get: vi.fn() } };
});

const collection = {
  id: "c1",
  slug: "coastal-fragments",
  title: "Coastal Fragments",
  description: "A documentary photography series tracing tidal erosion.",
  coverImage: "https://example.com/coastal-fragments-cover.jpg",
  artworks: [],
};

function renderDetail(data) {
  api.get.mockResolvedValue({ data });
  return renderWithProviders(
    <Routes>
      <Route path="/collections/:slug" element={<CollectionDetailPage />} />
    </Routes>,
    { route: "/collections/coastal-fragments" }
  );
}

beforeEach(() => vi.clearAllMocks());

describe("CollectionDetailPage", () => {
  it("shows the collection's own cover image as the banner background", async () => {
    const { container } = renderDetail(collection);
    await screen.findByRole("heading", { name: "Coastal Fragments" });
    const img = container.querySelector("img");
    expect(img).toHaveAttribute("src", "https://example.com/coastal-fragments-cover.jpg");
  });

  it("shows the 404 page for a collection that doesn't exist", async () => {
    api.get.mockRejectedValue(new ApiRequestError("Collection not found.", "NOT_FOUND", 404));
    renderWithProviders(
      <Routes>
        <Route path="/collections/:slug" element={<CollectionDetailPage />} />
      </Routes>,
      { route: "/collections/nope" }
    );
    expect(await screen.findByText(/couldn't find that page/i)).toBeInTheDocument();
  });

  it("uses a different cover image for a different collection (not a shared/generic background)", async () => {
    const other = { ...collection, slug: "quiet-interiors", title: "Quiet Interiors", coverImage: "https://example.com/quiet-interiors-cover.jpg" };
    api.get.mockResolvedValue({ data: other });
    const { container } = renderWithProviders(
      <Routes>
        <Route path="/collections/:slug" element={<CollectionDetailPage />} />
      </Routes>,
      { route: "/collections/quiet-interiors" }
    );
    await screen.findByRole("heading", { name: "Quiet Interiors" });
    expect(container.querySelector("img")).toHaveAttribute("src", "https://example.com/quiet-interiors-cover.jpg");
  });
});
