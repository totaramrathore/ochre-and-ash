import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Button from "../Button.jsx";

describe("Button", () => {
  it("renders a native button by default", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button", { name: "Click me" })).toBeInTheDocument();
  });

  it("renders as a router Link when `to` is provided", () => {
    render(
      <MemoryRouter>
        <Button to="/contact">Start a project</Button>
      </MemoryRouter>
    );
    const link = screen.getByRole("link", { name: "Start a project" });
    expect(link).toHaveAttribute("href", "/contact");
  });

  it("renders as a plain anchor when `href` is provided", () => {
    render(<Button href="https://example.com">External</Button>);
    expect(screen.getByRole("link", { name: "External" })).toHaveAttribute("href", "https://example.com");
  });

  it("respects the disabled state on a native button", () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole("button", { name: "Disabled" })).toBeDisabled();
  });
});
