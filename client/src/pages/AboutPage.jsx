
import Container from "../components/ui/Container.jsx";
import PageHeader from "../components/ui/PageHeader.jsx";
import CTASection from "../components/home/CTASection.jsx";
import FeaturedArtists from "../components/home/FeaturedArtists.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";

const VALUES = [
  { title: "Studio visits, not submission forms", body: "Every artist we represent was chosen after seeing their work in progress in person — we don't build a roster from open calls or portfolio spam." },
  { title: "Real provenance", body: "Every piece comes with a clear record of who made it, when, and how, so a collector always knows exactly what they're buying." },
  { title: "One accountable gallery", body: "Framing, shipping, and enquiries are handled directly by our team, not outsourced to a marketplace that never sees the actual work." },
];

export default function AboutPage() {
  usePageMeta({ title: "About the gallery", description: "Ochre & Ash was founded in 2011 on a short artist list, studio visits, and real provenance for every piece." });

  return (
    <>
      <PageHeader
        page="about"
        eyebrow="About the gallery"
        title="A small gallery built around a deliberately short artist list"
        description="Ochre & Ash was founded in 2011 on a simple premise: a gallery should know every artist it represents personally, and every collector should be able to ask a real question and get a real answer."
      />

      <section className="py-20">
        <Container className="grid gap-16 lg:grid-cols-3">
          {VALUES.map((value) => (
            <div key={value.title}>
              <h3 className="text-lg font-medium text-heading">{value.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-body">{value.body}</p>
            </div>
          ))}
        </Container>
      </section>

      <FeaturedArtists />

      <CTASection />
    </>
  );
}
