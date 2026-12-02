import Container from "../ui/Container.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import LoadingState from "../ui/LoadingState.jsx";
import ErrorState from "../ui/ErrorState.jsx";
import EmptyState from "../ui/EmptyState.jsx";
import Button from "../ui/Button.jsx";
import ArtworkCard from "../artworks/ArtworkCard.jsx";
import { useArtworks } from "../../hooks/useArtworks.js";

export default function FeaturedArtworks() {
  const { data, isLoading, isError, refetch } = useArtworks({ featured: true, pageSize: 4 });

  return (
    <section className="py-24">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Selected work"
            title="Recently featured"
            description="A rotating selection from our current gallery, across painting, photography, and sculpture."
          />
          <Button to="/gallery" variant="ghost" className="px-0 text-heading underline underline-offset-4">
            View full gallery
          </Button>
        </div>

        <div className="mt-14">
          {isLoading && <LoadingState rows={4} />}
          {isError && <ErrorState onRetry={refetch} />}
          {data && data.data.length === 0 && (
            <EmptyState title="No featured artworks yet" description="Check back soon — we're always adding new work." />
          )}
          {data && data.data.length > 0 && (
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {data.data.map((artwork) => (
                <ArtworkCard key={artwork.id} artwork={artwork} />
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
