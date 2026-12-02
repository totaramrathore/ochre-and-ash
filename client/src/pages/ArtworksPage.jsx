import { useState } from "react";
import Container from "../components/ui/Container.jsx";
import PageHeader from "../components/ui/PageHeader.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import ArtworkCard from "../components/artworks/ArtworkCard.jsx";
import ArtworkFilters from "../components/artworks/ArtworkFilters.jsx";
import { useArtworks } from "../hooks/useArtworks.js";
import { useCategories } from "../hooks/useCategories.js";
import { useDebouncedValue } from "../hooks/useDebouncedValue.js";
import { useFilteredPage } from "../hooks/useFilteredPage.js";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function ArtworksPage() {
  const [category, setCategory] = useState("");
  const [availability, setAvailability] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);
  const [page, setPage] = useFilteredPage(`${category}|${availability}|${debouncedSearch}`);

  const { data: categories } = useCategories("ARTWORK");
  const { data, isLoading, isError, refetch } = useArtworks({
    page,
    pageSize: 8,
    category: category || undefined,
    availability: availability || undefined,
    search: debouncedSearch || undefined,
  });

  usePageMeta({ title: "Gallery", description: "Browse original paintings, photography, sculpture, and illustration. Filter by category and availability." });

  return (
    <>
      <PageHeader
        page="gallery"
        eyebrow="Gallery"
        title="Original work, available now"
        description="Browse the full gallery by category and availability, or search by title, medium, or subject."
      />

      <section className="py-16">
        <Container>
          <ArtworkFilters
            categories={categories || []}
            activeCategory={category}
            onCategoryChange={setCategory}
            availability={availability}
            onAvailabilityChange={setAvailability}
            search={search}
            onSearchChange={setSearch}
          />

          <div className="mt-12">
            {isLoading && <LoadingState rows={8} />}
            {isError && <ErrorState onRetry={refetch} />}
            {data && data.data.length === 0 && (
              <EmptyState
                title="No artworks match those filters"
                description="Try a different category or availability, or clear your search."
              />
            )}
            {data && data.data.length > 0 && (
              <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
                {data.data.map((artwork) => (
                  <ArtworkCard key={artwork.id} artwork={artwork} />
                ))}
              </div>
            )}
          </div>

          {data?.meta && <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={setPage} />}
        </Container>
      </section>
    </>
  );
}
