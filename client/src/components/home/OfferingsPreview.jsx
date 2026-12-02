import Container from "../ui/Container.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import LoadingState from "../ui/LoadingState.jsx";
import ErrorState from "../ui/ErrorState.jsx";
import Button from "../ui/Button.jsx";
import { OfferingIcon } from "../../utils/offeringIcons.jsx";
import { useOfferings } from "../../hooks/useOfferings.js";

export default function OfferingsPreview() {
  const { data: offerings, isLoading, isError, refetch } = useOfferings();

  return (
    <section className="bg-surface py-24">
      <Container>
        <SectionHeading
          eyebrow="Commissions & services"
          title="Beyond the gallery wall"
          description="Custom portraits, illustration work, consultations, and exhibition partnerships — handled by the same team that runs the gallery."
        />

        <div className="mt-14">
          {isLoading && <LoadingState label="Loading offerings" rows={3} />}
          {isError && <ErrorState onRetry={refetch} />}
          {offerings && offerings.length === 0 && <p className="text-body">Offerings are being updated — check back shortly.</p>}
          {offerings && offerings.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {offerings.slice(0, 6).map((offering) => (
                <article
                  key={offering.id}
                  className="rounded-2xl border border-border bg-surface-raised p-8 transition-shadow hover:shadow-lg hover:shadow-black/5"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brass/15 text-brass-dark">
                    <OfferingIcon name={offering.icon} />
                  </div>
                  <h3 className="mt-6 text-lg font-medium text-heading">{offering.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-body">{offering.summary}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        <div className="mt-12 text-center">
          <Button to="/commissions" variant="outline" className="border-heading text-heading">
            View all commissions & services
          </Button>
        </div>
      </Container>
    </section>
  );
}
