import { useParams, Link } from "react-router-dom";
import Container from "../components/ui/Container.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import Button from "../components/ui/Button.jsx";
import { OfferingIcon } from "../utils/offeringIcons.jsx";
import { useOffering } from "../hooks/useOfferings.js";
import NotFoundPage from "./NotFoundPage.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function OfferingDetailPage() {
  const { slug } = useParams();
  const { data: offering, isLoading, isError, error, refetch } = useOffering(slug);


  usePageMeta({ title: offering?.title, description: offering?.summary });

  if (isLoading) return <Container className="py-24"><LoadingState rows={1} /></Container>;
  if (isError && error?.status === 404) return <NotFoundPage />;
  if (isError) return <Container className="py-24"><ErrorState onRetry={refetch} /></Container>;

  return (
    <>
      <section className="border-b border-border bg-surface py-16">
        <Container>
          <Link to="/commissions" className="text-sm text-brass-dark hover:underline">
            ← All commissions & services
          </Link>
          <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-brass/15 text-brass-dark">
            <OfferingIcon name={offering.icon} className="h-7 w-7" />
          </div>
          <h1 className="mt-6 max-w-2xl text-4xl font-medium leading-tight">{offering.title}</h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-body">{offering.summary}</p>
        </Container>
      </section>

      <section className="py-16">
        <Container className="max-w-3xl">
          <div className="prose-article text-base leading-relaxed text-body">
            <p>{offering.description}</p>
          </div>
          <div className="mt-10">
            <Button to="/contact" variant="primary">
              Start an enquiry
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
