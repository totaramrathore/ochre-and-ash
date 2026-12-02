import Container from "./Container.jsx";
import HeroBackground from "./HeroBackground.jsx";
import { useHeroMedia } from "../../hooks/useHeroMedia.js";

// A light static banner by default. When the admin configures rotating
// background media for this page key, it becomes a dark, image/video-backed
// banner instead — same content, different treatment, so pages the admin
// hasn't customized keep the original plain look.
export default function PageHeader({ eyebrow, title, description, page }) {
  const { data: slides } = useHeroMedia(page);
  const hasMedia = page && (slides || []).length > 0;

  if (hasMedia) {
    return (
      <section className="relative overflow-hidden bg-charcoal py-20 text-white">
        <HeroBackground slides={slides} />
        <div className="absolute inset-0 bg-charcoal/60" aria-hidden="true" />
        <Container className="relative">
          {eyebrow && <p className="mb-3 text-sm font-medium text-brass">{eyebrow}</p>}
          <h1 className="max-w-2xl text-4xl font-medium leading-tight text-white">{title}</h1>
          {description && <p className="mt-4 max-w-xl text-base leading-relaxed text-white/75">{description}</p>}
        </Container>
      </section>
    );
  }

  return (
    <section className="border-b border-border bg-surface py-16">
      <Container>
        {eyebrow && <p className="mb-3 text-sm font-medium text-brass-dark">{eyebrow}</p>}
        <h1 className="max-w-2xl text-4xl font-medium leading-tight">{title}</h1>
        {description && <p className="mt-4 max-w-xl text-base leading-relaxed text-body">{description}</p>}
      </Container>
    </section>
  );
}
