import { Link } from "react-router-dom";
import ResponsiveImage from "../ui/ResponsiveImage.jsx";

export default function CollectionCard({ collection }) {
  return (
    <Link to={`/collections/${collection.slug}`} className="group block">
      <div className="aspect-16/10 overflow-hidden rounded-2xl bg-surface">
        <ResponsiveImage
          src={collection.coverImage}
          alt={collection.title}
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <h3 className="mt-4 text-lg font-medium text-heading group-hover:text-brass-dark">{collection.title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-body">{collection.description}</p>
    </Link>
  );
}
