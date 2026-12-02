import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ArtworkFilters from "../ArtworkFilters.jsx";

const categories = [
  { id: "1", name: "Painting", slug: "painting" },
  { id: "2", name: "Photography", slug: "photography" },
];

function setup(props = {}) {
  const handlers = {
    onCategoryChange: vi.fn(),
    onAvailabilityChange: vi.fn(),
    onSearchChange: vi.fn(),
  };
  render(
    <ArtworkFilters
      categories={categories}
      activeCategory=""
      availability=""
      search=""
      {...handlers}
      {...props}
    />
  );
  return handlers;
}

describe("ArtworkFilters", () => {
  it("renders a pill per category plus 'All'", () => {
    setup();
    expect(screen.getByRole("button", { name: "All" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Painting" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Photography" })).toBeInTheDocument();
  });

  it("reports the selected category slug", () => {
    const { onCategoryChange } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Photography" }));
    expect(onCategoryChange).toHaveBeenCalledWith("photography");
  });

  it("clears the category when 'All' is chosen", () => {
    const { onCategoryChange } = setup({ activeCategory: "painting" });
    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(onCategoryChange).toHaveBeenCalledWith("");
  });

  it("reports availability changes", () => {
    const { onAvailabilityChange } = setup();
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "SOLD" } });
    expect(onAvailabilityChange).toHaveBeenCalledWith("SOLD");
  });

  it("reports search input as the user types", () => {
    const { onSearchChange } = setup();
    fireEvent.change(screen.getByLabelText("Search artworks"), { target: { value: "bronze" } });
    expect(onSearchChange).toHaveBeenCalledWith("bronze");
  });
});
