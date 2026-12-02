
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import PageHeader from "../components/ui/PageHeader.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import { OfferingIcon } from "../utils/offeringIcons.jsx";
import { useOfferings } from "../hooks/useOfferings.js";
import CTASection from "../components/home/CTASection.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function OfferingsPage() {
  const { data: offerings, isLoading, isError, refetch } = useOfferings();

  usePageMeta({ title: "Commissions & services", description: "Commission a portrait or illustration, book an art consultation, or partner with us on an exhibition." });

  return (
    <>
      <PageHeader
        page="commissions"
        eyebrow="Commissions & services"
        title="Work made for you, and support for the work you own"
        description="Commission a piece directly, get help placing and framing art, or partner with us on an exhibition."
      />

      <section className="py-20">
        <Container>
          {isLoading && <LoadingState rows={6} />}
          {isError && <ErrorState onRetry={refetch} />}
          {offerings && offerings.length === 0 && (
            <EmptyState title="Commissions are being updated" description="Please check back shortly, or contact us directly." />
          )}
          {offerings && offerings.length > 0 && (
            <div className="grid gap-8 sm:grid-cols-2">
              {offerings.map((offering) => (
                <Link
                  key={offering.id}
                  to={`/commissions/${offering.slug}`}
                  className="group flex flex-col rounded-2xl border border-border bg-surface-raised p-8 transition-shadow hover:shadow-lg hover:shadow-black/5"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brass/15 text-brass-dark">
                    <OfferingIcon name={offering.icon} />
                  </div>
                  <h2 className="mt-6 text-xl font-medium text-heading">{offering.title}</h2>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-body">{offering.summary}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-brass-dark">
                    Learn more <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </Container>
      </section>

      <CTASection />
    </>
  );
}
