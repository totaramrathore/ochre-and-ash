
import Container from "../components/ui/Container.jsx";
import PageHeader from "../components/ui/PageHeader.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import CollectionCard from "../components/collections/CollectionCard.jsx";
import { useCollections } from "../hooks/useCollections.js";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function CollectionsPage() {
  const { data: collections, isLoading, isError, refetch } = useCollections();

  usePageMeta({ title: "Collections", description: "Series and themed bodies of work, presented together." });

  return (
    <>
      <PageHeader
        page="collections"
        eyebrow="Collections"
        title="Bodies of work, presented together"
        description="Series and themed groupings that show how an artist's work develops across a set of pieces."
      />
      <section className="py-16">
        <Container>
          {isLoading && <LoadingState rows={3} />}
          {isError && <ErrorState onRetry={refetch} />}
          {collections && collections.length === 0 && (
            <EmptyState title="No collections yet" description="Curated collections will appear here once published." />
          )}
          {collections && collections.length > 0 && (
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {collections.map((collection) => (
                <CollectionCard key={collection.id} collection={collection} />
              ))}
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
