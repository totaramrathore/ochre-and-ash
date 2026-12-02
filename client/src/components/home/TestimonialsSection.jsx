import Container from "../ui/Container.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import Rating from "../ui/Rating.jsx";
import ErrorState from "../ui/ErrorState.jsx";
import { useTestimonials } from "../../hooks/useTestimonials.js";

export default function TestimonialsSection() {
  const { data: testimonials, isLoading, isError, refetch } = useTestimonials();

  return (
    <section className="bg-charcoal py-24 text-white">
      <Container>
        <SectionHeading
          eyebrow="Collector & gallery notes"
          title="What collectors and partners say"
          align="center"
          className="mx-auto text-center [&_h2]:text-white [&_p]:text-white/60"
        />

        <div className="mt-14">
          {isLoading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-40 animate-pulse rounded-2xl bg-white/5" />
              ))}
            </div>
          )}
          {isError && <ErrorState message="Could not load testimonials." onRetry={refetch} />}
          {testimonials && testimonials.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {testimonials.map((t) => (
                <figure key={t.id} className="rounded-2xl bg-white/5 p-6">
                  <Rating value={t.rating} />
                  <blockquote className="mt-4 text-sm leading-relaxed text-white/80">“{t.quote}”</blockquote>
                  <figcaption className="mt-4 text-sm">
                    <span className="font-medium text-white">{t.clientName}</span>
                    {t.clientRole && <span className="text-white/50">, {t.clientRole}</span>}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
