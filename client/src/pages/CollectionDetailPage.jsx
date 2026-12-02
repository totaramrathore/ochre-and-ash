import { useParams, Link } from "react-router-dom";
import Container from "../components/ui/Container.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import HeroBackground from "../components/ui/HeroBackground.jsx";
import ArtworkCard from "../components/artworks/ArtworkCard.jsx";
import { useCollection } from "../hooks/useCollections.js";
import NotFoundPage from "./NotFoundPage.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function CollectionDetailPage() {
  const { slug } = useParams();
  const { data: collection, isLoading, isError, error, refetch } = useCollection(slug);


  usePageMeta({ title: collection && `${collection.title} (collection)`, description: collection?.description, image: collection?.coverImage });

  if (isLoading) return <Container className="py-24"><LoadingState rows={1} /></Container>;
  if (isError && error?.status === 404) return <NotFoundPage />;
  if (isError) return <Container className="py-24"><ErrorState onRetry={refetch} /></Container>;

  return (
    <>
      {/* This banner uses the collection's OWN cover image (set when it was
          created/edited in the admin) — not the "Collections" hero media
          configured for the listing page, which is a shared, generic
          background and would be the same for every collection here if used. */}
      <section className="relative overflow-hidden bg-charcoal py-16 text-white">
        <HeroBackground slides={[{ id: collection.id, type: "IMAGE", url: collection.coverImage }]} />
        <div className="absolute inset-0 bg-charcoal/60" aria-hidden="true" />
        <Container className="relative">
          <Link to="/collections" className="text-sm text-brass hover:underline">
            ← All collections
          </Link>
          <h1 className="mt-4 max-w-3xl text-4xl font-medium leading-tight text-white">{collection.title}</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-white/75">{collection.description}</p>
        </Container>
      </section>

      <section className="py-16">
        <Container>
          {collection.artworks.length === 0 ? (
            <EmptyState title="No artworks in this collection yet" description="Check back soon as work is added." />
          ) : (
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {collection.artworks.map((artwork) => (
                <ArtworkCard key={artwork.id} artwork={artwork} />
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
