import { Brush, Palette, Compass, Images, ScrollText, Frame, Sparkles } from "lucide-react";

// Maps the semantic icon key stored on each Offering (commission/service)
// record to a component. Kept on the frontend, not in the database, so the
// icon set can evolve independently of stored content and the API JSON
// stays plain and serializable.
const OFFERING_ICONS = {
  brush: Brush,
  palette: Palette,
  compass: Compass,
  gallery: Images,
  scroll: ScrollText,
  frame: Frame,
};

export function OfferingIcon({ name, className = "h-6 w-6" }) {
  const Icon = OFFERING_ICONS[name] || Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
