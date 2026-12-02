import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import ArtworksPage from "../ArtworksPage.jsx";
import { renderWithProviders } from "../../test/utils.jsx";
import { api } from "../../lib/api.js";

vi.mock("../../lib/api.js", async () => {
  const actual = await vi.importActual("../../lib/api.js");
  return { ...actual, api: { get: vi.fn() } };
});

const artwork = {
  id: "1",
  slug: "rhythm-study-no-3",
  title: "Rhythm Study No. 3",
  artistName: "Idris Faulkner",
  medium: "Acrylic on canvas",
  year: 2023,
  price: 4200,
  availability: "AVAILABLE",
  coverImage: "https://example.com/a.jpg",
};

function mockApi({ artworks, categories = [], error } = {}) {
  api.get.mockImplementation((path) => {
    if (path.startsWith("/categories")) return Promise.resolve({ data: categories });
    if (path.startsWith("/artworks")) {
      if (error) return Promise.reject(error);
      return Promise.resolve({ data: artworks, meta: { page: 1, pageSize: 8, total: artworks.length, totalPages: 1 } });
    }
    return Promise.resolve({ data: [] });
  });
}

beforeEach(() => vi.clearAllMocks());

describe("ArtworksPage (gallery)", () => {
  it("shows a loading indicator while artworks are being fetched", () => {
    api.get.mockReturnValue(new Promise(() => {})); // never resolves
    renderWithProviders(<ArtworksPage />);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("renders artwork cards once loaded", async () => {
    mockApi({ artworks: [artwork] });
    renderWithProviders(<ArtworksPage />);
    expect(await screen.findByText("Rhythm Study No. 3")).toBeInTheDocument();
    expect(screen.getByText("Idris Faulkner")).toBeInTheDocument();
  });

  it("explains the empty state when nothing matches", async () => {
    mockApi({ artworks: [] });
    renderWithProviders(<ArtworksPage />);
    expect(await screen.findByText("No artworks match those filters")).toBeInTheDocument();
  });

  it("shows an error state with a retry action when the API fails", async () => {
    mockApi({ artworks: [], error: new Error("boom") });
    renderWithProviders(<ArtworksPage />);
    expect(await screen.findByText(/hit a snag/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /try again/i })).toBeInTheDocument();
  });

  it("requests artworks from the API with the default page size", async () => {
    mockApi({ artworks: [artwork] });
    renderWithProviders(<ArtworksPage />);
    await waitFor(() => expect(api.get).toHaveBeenCalledWith(expect.stringContaining("/artworks?")));
    expect(api.get).toHaveBeenCalledWith(expect.stringContaining("pageSize=8"));
  });
});
