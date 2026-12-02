
import Hero from "../components/home/Hero.jsx";
import IntroSection from "../components/home/IntroSection.jsx";
import FeaturedArtists from "../components/home/FeaturedArtists.jsx";
import FeaturedArtworks from "../components/home/FeaturedArtworks.jsx";
import OfferingsPreview from "../components/home/OfferingsPreview.jsx";
import TestimonialsSection from "../components/home/TestimonialsSection.jsx";
import LatestArticles from "../components/home/LatestArticles.jsx";
import CTASection from "../components/home/CTASection.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function HomePage() {
  usePageMeta({ title: "Fine Art Gallery", description: "Original artwork from independent painters, photographers, sculptors, and illustrators. Browse the gallery, meet the artists, and commission new work." });

  return (
    <>
      <Hero />
      <IntroSection />
      <FeaturedArtworks />
      <FeaturedArtists />
      <OfferingsPreview />
      <TestimonialsSection />
      <LatestArticles />
      <CTASection />
    </>
  );
}
