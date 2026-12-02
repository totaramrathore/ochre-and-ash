import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import { Routes, Route } from "react-router-dom";
import ArtworkDetailPage from "../ArtworkDetailPage.jsx";
import { renderWithProviders } from "../../test/utils.jsx";
import { api, ApiRequestError } from "../../lib/api.js";

vi.mock("../../lib/api.js", async () => {
  const actual = await vi.importActual("../../lib/api.js");
  return { ...actual, api: { get: vi.fn() } };
});

const artwork = {
  id: "1",
  slug: "untitled-fold-vii",
  title: "Untitled (Fold VII)",
  artistName: "Idris Faulkner",
  artistSlug: "idris-faulkner",
  medium: "Acrylic and paper on panel",
  style: "Abstract",
  dimensions: "48 x 60 in",
  year: 2024,
  price: 6800,
  availability: "AVAILABLE",
  description: "Built from more than forty individual layers of acrylic.",
  coverImage: "https://example.com/cover.jpg",
  categoryName: "Mixed Media",
  collectionTitle: null,
  images: [{ id: "i1", url: "https://example.com/1.jpg", altText: "Detail view 1" }],
  relatedArtworks: [],
};

function renderDetail(data) {
  api.get.mockResolvedValue({ data });
  renderWithProviders(
    <Routes>
      <Route path="/gallery/:slug" element={<ArtworkDetailPage />} />
    </Routes>,
    { route: "/gallery/untitled-fold-vii" }
  );
}

beforeEach(() => vi.clearAllMocks());

describe("ArtworkDetailPage", () => {
  it("shows the artwork's key details", async () => {
    renderDetail(artwork);
    expect(await screen.findByRole("heading", { name: "Untitled (Fold VII)" })).toBeInTheDocument();
    expect(screen.getByText("Acrylic and paper on panel")).toBeInTheDocument();
    expect(screen.getByText("48 x 60 in")).toBeInTheDocument();
    expect(screen.getByText("$6,800")).toBeInTheDocument();
  });

  it("links the artist name to their profile", async () => {
    renderDetail(artwork);
    const link = await screen.findByRole("link", { name: "Idris Faulkner" });
    expect(link).toHaveAttribute("href", "/artists/idris-faulkner");
  });

  it("links the enquiry button to the contact form pre-filled with this artwork", async () => {
    renderDetail(artwork);
    const cta = await screen.findByRole("link", { name: /enquire about this piece/i });
    const href = cta.getAttribute("href");
    expect(href).toContain("/contact?");
    expect(href).toContain("artwork=Untitled+%28Fold+VII%29");
    expect(href).toContain("type=Purchase+enquiry");
  });

  it("swaps the main image when a thumbnail is chosen", async () => {
    renderDetail(artwork);
    await screen.findByRole("heading", { name: "Untitled (Fold VII)" });
    fireEvent.click(screen.getByRole("button", { name: /Detail view 1/ }));
    expect(screen.getByAltText("Detail view 1", { selector: "img.object-cover.h-full.w-full" })).toBeInTheDocument();
  });

  it("does not offer an enquiry button for sold work", async () => {
    renderDetail({ ...artwork, availability: "SOLD" });
    await screen.findByRole("heading", { name: "Untitled (Fold VII)" });
    expect(screen.queryByRole("link", { name: /enquire about this piece/i })).not.toBeInTheDocument();
    expect(screen.getByText(/this piece has sold/i)).toBeInTheDocument();
  });

  it("shows the 404 page when the artwork does not exist", async () => {
    api.get.mockRejectedValue(new ApiRequestError("Artwork not found.", "NOT_FOUND", 404));
    renderWithProviders(
      <Routes>
        <Route path="/gallery/:slug" element={<ArtworkDetailPage />} />
      </Routes>,
      { route: "/gallery/nope" }
    );
    expect(await screen.findByText(/couldn't find that page/i)).toBeInTheDocument();
  });
});
