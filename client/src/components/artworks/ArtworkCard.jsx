import { Link } from "react-router-dom";
import { formatPrice, formatAvailability } from "../../utils/formatters.js";
import ResponsiveImage from "../ui/ResponsiveImage.jsx";

const BADGE_STYLES = {
  AVAILABLE: "bg-success/10 text-success",
  SOLD: "bg-muted/15 text-muted",
  NOT_FOR_SALE: "bg-muted/15 text-muted",
};

export default function ArtworkCard({ artwork }) {
  return (
    <Link to={`/gallery/${artwork.slug}`} className="group block">
      <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-surface">
        <ResponsiveImage
          src={artwork.coverImage}
          alt={artwork.title}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-medium ${BADGE_STYLES[artwork.availability] || BADGE_STYLES.AVAILABLE}`}
        >
          {formatAvailability(artwork.availability)}
        </span>
      </div>
      <div className="mt-4">
        {artwork.artistName && <p className="text-xs font-medium uppercase tracking-wide text-brass-dark">{artwork.artistName}</p>}
        <h3 className="mt-1 text-lg font-medium text-heading group-hover:text-brass-dark">{artwork.title}</h3>
        <p className="mt-1 text-sm text-muted">
          {artwork.medium}
          {artwork.year ? ` · ${artwork.year}` : ""}
        </p>
        {artwork.availability !== "NOT_FOR_SALE" && (
          <p className="mt-1 text-sm font-medium text-heading">{formatPrice(artwork.price)}</p>
        )}
      </div>
    </Link>
  );
}
