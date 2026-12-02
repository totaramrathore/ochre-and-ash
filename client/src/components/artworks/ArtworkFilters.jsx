import { Search } from "lucide-react";

export default function ArtworkFilters({
  categories,
  activeCategory,
  onCategoryChange,
  availability,
  onAvailabilityChange,
  search,
  onSearchChange,
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <FilterPill active={!activeCategory} onClick={() => onCategoryChange("")}>
          All
        </FilterPill>
        {categories.map((c) => (
          <FilterPill key={c.id} active={activeCategory === c.slug} onClick={() => onCategoryChange(c.slug)}>
            {c.name}
          </FilterPill>
        ))}

        <select
          value={availability}
          onChange={(e) => onAvailabilityChange(e.target.value)}
          className="rounded-full border border-border px-4 py-1.5 text-sm font-medium text-heading"
        >
          <option value="">Any availability</option>
          <option value="AVAILABLE">Available</option>
          <option value="SOLD">Sold</option>
          <option value="NOT_FOR_SALE">Not for sale</option>
        </select>
      </div>

      <label className="relative">
        <span className="sr-only">Search artworks</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search artworks…"
          className="w-full rounded-full border border-border bg-surface-raised py-2 pl-9 pr-4 text-sm outline-none focus:border-brass-dark sm:w-64"
        />
      </label>
    </div>
  );
}

function FilterPill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
        active ? "border-charcoal bg-charcoal text-white" : "border-border text-heading hover:border-charcoal"
      }`}
    >
      {children}
    </button>
  );
}
