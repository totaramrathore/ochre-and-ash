import { useParams, Link } from "react-router-dom";
import Container from "../components/ui/Container.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Button from "../components/ui/Button.jsx";
import ArtworkCard from "../components/artworks/ArtworkCard.jsx";
import ResponsiveImage from "../components/ui/ResponsiveImage.jsx";
import { useArtist } from "../hooks/useArtists.js";
import NotFoundPage from "./NotFoundPage.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function ArtistDetailPage() {
  const { slug } = useParams();
  const { data: artist, isLoading, isError, error, refetch } = useArtist(slug);


  usePageMeta({
    title: artist?.name,
    description: artist && artist.bio.slice(0, 155),
    image: artist?.profileImage,
    jsonLd: artist && { "@context": "https://schema.org", "@type": "Person", name: artist.name, description: artist.bio, jobTitle: "Artist" },
  });

  if (isLoading) return <Container className="py-24"><LoadingState rows={1} /></Container>;
  if (isError && error?.status === 404) return <NotFoundPage />;
  if (isError) return <Container className="py-24"><ErrorState onRetry={refetch} /></Container>;

  return (
    <>
      <section className="border-b border-border bg-surface py-16">
        <Container className="grid gap-10 md:grid-cols-3 md:items-center">
          <div className="aspect-square overflow-hidden rounded-3xl bg-surface md:col-span-1">
            <ResponsiveImage
              src={artist.profileImage}
              alt={`Portrait of ${artist.name}`}
              priority
              sizes="(min-width: 768px) 33vw, 100vw"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="md:col-span-2">
            <Link to="/artists" className="text-sm text-brass-dark hover:underline">
              ← All artists
            </Link>
            <h1 className="mt-4 text-4xl font-medium leading-tight">{artist.name}</h1>
            {artist.specialties && <p className="mt-2 text-sm font-medium text-brass-dark">{artist.specialties}</p>}
            <p className="mt-6 leading-relaxed text-body">{artist.bio}</p>
          </div>
        </Container>
      </section>

      {artist.statement && (
        <section className="py-16">
          <Container className="max-w-3xl">
            <h2 className="text-2xl font-medium">Artist statement</h2>
            <blockquote className="mt-6 border-l-2 border-brass pl-6 text-lg leading-relaxed text-body">
              {artist.statement}
            </blockquote>
          </Container>
        </section>
      )}

      <section className="border-t border-border bg-surface py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="text-2xl font-medium">Work by {artist.name}</h2>
            <Button to="/contact" variant="outline" className="border-heading text-heading">
              Enquire about this artist
            </Button>
          </div>
          <div className="mt-10">
            {artist.artworks.length === 0 ? (
              <EmptyState title="No artworks listed yet" description="This artist's work will appear here once it's added to the gallery." />
            ) : (
              <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
                {artist.artworks.map((artwork) => (
                  <ArtworkCard key={artwork.id} artwork={{ ...artwork, artistName: artist.name }} />
                ))}
              </div>
            )}
          </div>
        </Container>
      </section>
    </>
  );
}
