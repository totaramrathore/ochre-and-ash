import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider } from "../../../context/AuthContext.jsx";
import Header from "../Header.jsx";

function renderHeader(route = "/") {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter initialEntries={[route]}>
          <Header />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe("Header", () => {
  it("shows the gallery brand and the art-domain navigation links", () => {
    renderHeader();
    const nav = screen.getByRole("navigation", { name: "Primary" });
    for (const label of ["Home", "Gallery", "Artists", "Collections", "Commissions", "Journal", "Contact"]) {
      expect(within(nav).getByRole("link", { name: label })).toBeInTheDocument();
    }
    expect(screen.getAllByText(/Ochre/)[0]).toBeInTheDocument();
  });

  it("points the Gallery link at /gallery", () => {
    renderHeader();
    const nav = screen.getByRole("navigation", { name: "Primary" });
    expect(within(nav).getByRole("link", { name: "Gallery" })).toHaveAttribute("href", "/gallery");
  });

  it("offers sign in / register and a cart link to signed-out visitors", () => {
    renderHeader();
    expect(screen.getAllByRole("link", { name: "Sign in" })[0]).toHaveAttribute("href", "/login");
    expect(screen.getAllByRole("link", { name: "Register" })[0]).toHaveAttribute("href", "/register");
    expect(screen.getAllByRole("link", { name: /^Cart/ })[0]).toHaveAttribute("href", "/cart");
  });

  it("opens and closes the mobile menu with the toggle button", () => {
    renderHeader();
    expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("navigation", { name: "Mobile" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument();
  });
});
