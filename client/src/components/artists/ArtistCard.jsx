import { Link } from "react-router-dom";
import ResponsiveImage from "../ui/ResponsiveImage.jsx";

export default function ArtistCard({ artist }) {
  return (
    <Link to={`/artists/${artist.slug}`} className="group block text-center">
      <div className="mx-auto aspect-square w-full overflow-hidden rounded-2xl bg-surface">
        <ResponsiveImage
          src={artist.profileImage}
          alt={artist.name}
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <h3 className="mt-4 text-lg font-medium text-heading group-hover:text-brass-dark">{artist.name}</h3>
      {artist.specialties && <p className="mt-1 text-sm text-muted">{artist.specialties}</p>}
    </Link>
  );
}
