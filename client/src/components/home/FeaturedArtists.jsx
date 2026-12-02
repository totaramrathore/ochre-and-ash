import Container from "../ui/Container.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import LoadingState from "../ui/LoadingState.jsx";
import ErrorState from "../ui/ErrorState.jsx";
import ArtistCard from "../artists/ArtistCard.jsx";
import { useArtists } from "../../hooks/useArtists.js";

export default function FeaturedArtists() {
  const { data: artists, isLoading, isError, refetch } = useArtists();
  const featured = (artists || []).slice(0, 4);

  return (
    <section className="bg-surface py-24">
      <Container>
        <SectionHeading
          eyebrow="The artists"
          title="Represented artists"
          description="A small, deliberately curated roster — every artist here was chosen through a studio visit, not a submission form."
        />

        <div className="mt-14">
          {isLoading && <LoadingState rows={4} />}
          {isError && <ErrorState onRetry={refetch} />}
          {featured.length > 0 && (
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((artist) => (
                <ArtistCard key={artist.id} artist={artist} />
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
