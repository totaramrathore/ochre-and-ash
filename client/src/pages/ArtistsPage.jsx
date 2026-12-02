
import Container from "../components/ui/Container.jsx";
import PageHeader from "../components/ui/PageHeader.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import ArtistCard from "../components/artists/ArtistCard.jsx";
import { useArtists } from "../hooks/useArtists.js";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function ArtistsPage() {
  const { data: artists, isLoading, isError, refetch } = useArtists();

  usePageMeta({ title: "Artists", description: "The painters, photographers, sculptors, and illustrators represented by Ochre & Ash." });

  return (
    <>
      <PageHeader
        page="artists"
        eyebrow="Artists"
        title="The artists we represent"
        description="Painters, photographers, sculptors, and illustrators — each chosen after a studio visit."
      />
      <section className="py-16">
        <Container>
          {isLoading && <LoadingState rows={4} />}
          {isError && <ErrorState onRetry={refetch} />}
          {artists && artists.length === 0 && (
            <EmptyState title="No artists listed yet" description="Our roster is being updated — please check back soon." />
          )}
          {artists && artists.length > 0 && (
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {artists.map((artist) => (
                <ArtistCard key={artist.id} artist={artist} />
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
