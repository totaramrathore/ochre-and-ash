import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ArtworkCard from "../ArtworkCard.jsx";

const baseArtwork = {
  id: "1",
  slug: "morning-light-kitchen-window",
  title: "Morning Light, Kitchen Window",
  artistName: "Naomi Kessler",
  medium: "Oil on linen",
  year: 2024,
  price: 3200,
  availability: "AVAILABLE",
  coverImage: "https://example.com/cover.jpg",
};

function renderCard(overrides = {}) {
  return render(
    <MemoryRouter>
      <ArtworkCard artwork={{ ...baseArtwork, ...overrides }} />
    </MemoryRouter>
  );
}

describe("ArtworkCard", () => {
  it("shows title, artist, medium, year, and a formatted price", () => {
    renderCard();
    expect(screen.getByText("Morning Light, Kitchen Window")).toBeInTheDocument();
    expect(screen.getByText("Naomi Kessler")).toBeInTheDocument();
    expect(screen.getByText("Oil on linen · 2024")).toBeInTheDocument();
    expect(screen.getByText("$3,200")).toBeInTheDocument();
  });

  it("links to the gallery detail page by slug", () => {
    renderCard();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/gallery/morning-light-kitchen-window");
  });

  it("uses the artwork title as the image alt text", () => {
    renderCard();
    expect(screen.getByAltText("Morning Light, Kitchen Window")).toBeInTheDocument();
  });

  it("shows 'Price on enquiry' when no price is set", () => {
    renderCard({ price: null });
    expect(screen.getByText("Price on enquiry")).toBeInTheDocument();
  });

  it("labels sold work as Sold", () => {
    renderCard({ availability: "SOLD" });
    expect(screen.getByText("Sold")).toBeInTheDocument();
  });

  it("hides the price for work that is not for sale", () => {
    renderCard({ availability: "NOT_FOR_SALE", price: null });
    expect(screen.getByText("Not for sale")).toBeInTheDocument();
    expect(screen.queryByText("Price on enquiry")).not.toBeInTheDocument();
  });
});
