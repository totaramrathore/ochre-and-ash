import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import PageHeader from "../PageHeader.jsx";
import { renderWithProviders } from "../../../test/utils.jsx";
import { api } from "../../../lib/api.js";

vi.mock("../../../lib/api.js", async () => {
  const actual = await vi.importActual("../../../lib/api.js");
  return { ...actual, api: { get: vi.fn() } };
});

beforeEach(() => vi.clearAllMocks());

describe("PageHeader", () => {
  it("renders the plain static banner when no page key is given", () => {
    renderWithProviders(<PageHeader eyebrow="Gallery" title="Original work, available now" />);
    expect(screen.getByRole("heading", { name: "Original work, available now" })).toBeInTheDocument();
    expect(api.get).not.toHaveBeenCalled();
  });

  it("renders the plain static banner when the page has no configured slides", async () => {
    api.get.mockResolvedValue({ data: [] });
    renderWithProviders(<PageHeader page="gallery" eyebrow="Gallery" title="Original work, available now" />);
    await waitFor(() => expect(api.get).toHaveBeenCalled());
    expect(screen.getByRole("heading", { name: "Original work, available now" })).toBeInTheDocument();
    expect(document.querySelector("img")).not.toBeInTheDocument();
  });

  it("renders a media background when the page has active slides", async () => {
    api.get.mockResolvedValue({ data: [{ id: "1", type: "IMAGE", url: "https://example.com/a.jpg" }] });
    const { container } = renderWithProviders(<PageHeader page="artists" eyebrow="Artists" title="The artists we represent" />);
    await waitFor(() => expect(container.querySelector("img")).toBeInTheDocument());
    expect(container.querySelector("img")).toHaveAttribute("src", "https://example.com/a.jpg");
    expect(screen.getByRole("heading", { name: "The artists we represent" })).toBeInTheDocument();
  });

  it("queries hero media using the given page key, without sending any staff auth token", () => {
    // Regression test: this request must never carry a Bearer token, even if
    // the browser also holds a staff session (e.g. an admin with two tabs
    // open). Otherwise the server's intentional staff-preview behavior would
    // make an inactive slide still appear on the public page, which makes
    // the admin's Active/Inactive toggle look broken.
    api.get.mockResolvedValue({ data: [] });
    renderWithProviders(<PageHeader page="commissions" title="Commissions" />);
    expect(api.get).toHaveBeenCalledWith("/hero-media?page=commissions", { auth: false });
  });
});
