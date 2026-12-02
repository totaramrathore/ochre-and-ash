import { ArrowRight } from "lucide-react";
import Container from "../ui/Container.jsx";
import Button from "../ui/Button.jsx";
import HeroBackground from "../ui/HeroBackground.jsx";
import { useHeroMedia } from "../../hooks/useHeroMedia.js";

export default function Hero() {
  const { data: slides } = useHeroMedia("home");
  const hasMedia = (slides || []).length > 0;

  return (
    <section className="relative overflow-hidden bg-charcoal text-white">
      <HeroBackground slides={slides || []} />
      {/* Uniform tint on top of photo/video backgrounds so text stays legible
          regardless of how bright the media is; skipped when there's no media
          since the radial accent below is enough on the plain charcoal base. */}
      {hasMedia && <div className="absolute inset-0 bg-charcoal/55" aria-hidden="true" />}
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 15% 20%, rgba(201,161,92,0.25), transparent 45%), radial-gradient(circle at 85% 70%, rgba(201,161,92,0.15), transparent 40%)",
        }}
        aria-hidden="true"
      />
      <Container className="relative py-24 sm:py-32">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-full border border-brass/40 px-4 py-1.5 text-xs font-medium tracking-wide text-brass">
            Representing independent artists since 2011
          </span>
          <h1 className="mt-6 text-4xl font-medium leading-[1.1] text-white sm:text-5xl lg:text-6xl">
            Original artwork, chosen with the same care it was made.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/70">
            Ochre &amp; Ash represents independent painters, photographers, sculptors, and
            illustrators — pairing serious collectors with original work, and connecting artists
            with people who'll actually live with what they buy.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Button to="/gallery" variant="primary">
              Browse the gallery
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button to="/artists" variant="outlineLight">
              Meet the artists
            </Button>
          </div>
        </div>

        <dl className="mt-20 grid grid-cols-2 gap-8 border-t border-white/10 pt-10 sm:grid-cols-4">
          {[
            ["14", "Years in practice"],
            ["220+", "Original works sold"],
            ["30+", "Represented artists"],
            ["3", "Annual exhibitions"],
          ].map(([value, label]) => (
            <div key={label} className="flex flex-col">
              {/* dt/dd order is reversed visually (not in the DOM) so the markup
                  stays a valid <dl> (a stray <p> here fails the definition-list
                  a11y audit) while the value still reads as the prominent line. */}
              <dd className="order-1 font-display text-3xl font-medium text-white">{value}</dd>
              <dt className="order-2 mt-1 text-sm text-white/60">{label}</dt>
            </div>
          ))}
        </dl>
      </Container>
    </section>
  );
}
