import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, fireEvent, waitFor } from "@testing-library/react";
import ContactPage from "../ContactPage.jsx";
import { api, ApiRequestError } from "../../lib/api.js";
import { renderWithProviders } from "../../test/utils.jsx";

vi.mock("../../lib/api.js", async () => {
  const actual = await vi.importActual("../../lib/api.js");
  return {
    ...actual,
    // get() backs PageHeader's useHeroMedia("contact") call — resolving to no
    // slides keeps the page header in its default (non-media) state for
    // these tests, which are about the form, not the header background.
    api: { post: vi.fn(), get: vi.fn().mockResolvedValue({ data: [] }) },
  };
});

function renderPage(route = "/contact") {
  renderWithProviders(<ContactPage />, { route });
}

beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockResolvedValue({ data: [] });
});

describe("ContactPage", () => {
  it("renders the honeypot field hidden from view", () => {
    renderPage();
    const honeypot = document.querySelector('input[name="website"]');
    expect(honeypot).toBeInTheDocument();
    expect(honeypot).toHaveClass("hidden");
    expect(honeypot).toHaveAttribute("aria-hidden", "true");
  });

  it("shows the success state after a successful submission", async () => {
    api.post.mockResolvedValueOnce({ data: { message: "Thank you for reaching out." } });
    renderPage();

    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Jane Doe" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "jane@example.com" } });
    fireEvent.change(screen.getByLabelText("Your message"), {
      target: { value: "I would like a quote for a kitchen remodel." },
    });

    fireEvent.click(screen.getByRole("button", { name: /send enquiry/i }));

    await waitFor(() => expect(screen.getByText("Enquiry sent")).toBeInTheDocument());
    expect(api.post).toHaveBeenCalledWith(
      "/contact",
      expect.objectContaining({ name: "Jane Doe", email: "jane@example.com" }),
      { auth: false }
    );
  });

  it("surfaces field-level validation errors returned by the server", async () => {
    api.post.mockRejectedValueOnce(
      new ApiRequestError("Invalid request data.", "VALIDATION_ERROR", 422, [
        { path: "email", message: "Enter a valid email address." },
      ])
    );
    renderPage();

    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Jane Doe" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "not-an-email" } });
    fireEvent.change(screen.getByLabelText("Your message"), {
      target: { value: "I would like a quote for a kitchen remodel." },
    });

    fireEvent.click(screen.getByRole("button", { name: /send enquiry/i }));

    await waitFor(() => expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument());
    expect(screen.getByText(/please fix the highlighted fields/i)).toBeInTheDocument();
  });

  it("shows a rate-limit specific message when throttled", async () => {
    api.post.mockRejectedValueOnce(new ApiRequestError("Too many submissions.", "RATE_LIMITED", 429));
    renderPage();

    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Jane Doe" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "jane@example.com" } });
    fireEvent.change(screen.getByLabelText("Your message"), {
      target: { value: "I would like a quote for a kitchen remodel." },
    });

    fireEvent.click(screen.getByRole("button", { name: /send enquiry/i }));

    await waitFor(() => expect(screen.getByText(/try again a bit later/i)).toBeInTheDocument());
  });
});

describe("ContactPage prefill from an artwork page", () => {
  it("pre-fills the enquiry type and artwork from the URL", () => {
    renderPage("/contact?type=Purchase+enquiry&artwork=Untitled+%28Fold+VII%29");
    expect(screen.getByLabelText("Enquiry type")).toHaveValue("Purchase enquiry");
    expect(screen.getByLabelText("Artwork of interest (optional)")).toHaveValue("Untitled (Fold VII)");
  });

  it("sends the enquiry fields to the API", async () => {
    api.post.mockResolvedValueOnce({ data: { message: "ok" } });
    renderPage("/contact?type=Purchase+enquiry&artwork=Rhythm+Study");
    fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Jane Doe" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "jane@example.com" } });
    fireEvent.change(screen.getByLabelText("Your message"), { target: { value: "Is this piece still available?" } });
    fireEvent.click(screen.getByRole("button", { name: /send enquiry/i }));

    await waitFor(() => expect(api.post).toHaveBeenCalled());
    expect(api.post).toHaveBeenCalledWith(
      "/contact",
      expect.objectContaining({ enquiryType: "Purchase enquiry", artworkOfInterest: "Rhythm Study" }),
      { auth: false }
    );
  });
});
