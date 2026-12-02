import Container from "../ui/Container.jsx";
import Button from "../ui/Button.jsx";
import ResponsiveImage from "../ui/ResponsiveImage.jsx";
import { useHeroMedia } from "../../hooks/useHeroMedia.js";

// The two side-by-side panels default to a decorative gradient (no content
// to manage), but an admin can replace either or both with a real photo or
// short video via Admin → Hero backgrounds → "Home — Philosophy images".
// Only the first two slides (by order) are used; this section never rotates.
function Panel({ slide, gradientClassName, offset }) {
  const shapeClassName = `aspect-3/4 rounded-3xl object-cover ${offset ? "translate-y-8" : ""}`;

  if (!slide) {
    return <div className={`${shapeClassName} ${gradientClassName}`} aria-hidden="true" />;
  }
  if (slide.type === "VIDEO") {
    return <video src={slide.url} className={shapeClassName} autoPlay muted loop playsInline />;
  }
  return <ResponsiveImage src={slide.url} alt="" sizes="(min-width: 1024px) 25vw, 50vw" className={shapeClassName} />;
}

export default function IntroSection() {
  const { data: slides } = useHeroMedia("home_intro");
  const [first, second] = slides || [];

  return (
    <section className="py-24">
      <Container className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div className="grid grid-cols-2 gap-4">
          <Panel slide={first} offset gradientClassName="bg-linear-to-br from-brass/30 to-charcoal/80" />
          <Panel slide={second} gradientClassName="bg-linear-to-tr from-charcoal/90 to-brass/20" />
        </div>
        <div>
          <p className="mb-3 text-sm font-medium text-brass-dark">Our philosophy</p>
          <h2 className="text-3xl font-medium leading-tight sm:text-4xl">
            We represent fewer artists, and represent them properly.
          </h2>
          <p className="mt-6 leading-relaxed text-body">
            Every artist we work with is chosen personally, not algorithmically — we visit
            studios, see work in progress, and get to know how someone actually makes what they
            make before we ever put a price on it.
          </p>
          <p className="mt-4 leading-relaxed text-body">
            For collectors, that means every piece in our gallery comes with real context: who
            made it, how, and why. For artists, it means a gallery that handles framing,
            enquiries, and sales so they can spend their time in the studio.
          </p>
          <div className="mt-8">
            <Button to="/artists" variant="outline" className="border-heading text-heading">
              Meet our artists
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
