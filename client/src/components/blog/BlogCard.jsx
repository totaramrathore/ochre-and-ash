import { Link } from "react-router-dom";
import { formatDate } from "../../utils/formatters.js";
import ResponsiveImage from "../ui/ResponsiveImage.jsx";

export default function BlogCard({ post }) {
  return (
    <Link to={`/blog/${post.slug}`} className="group block">
      <div className="aspect-16/10 overflow-hidden rounded-2xl bg-surface">
        <ResponsiveImage
          src={post.coverImage}
          alt={post.title}
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="mt-4">
        {post.categoryName && (
          <p className="text-xs font-medium uppercase tracking-wide text-brass-dark">{post.categoryName}</p>
        )}
        <h3 className="mt-1 text-lg font-medium text-heading group-hover:text-brass-dark">{post.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-body">{post.excerpt}</p>
        <p className="mt-3 text-xs text-muted">{formatDate(post.publishedAt)}</p>
      </div>
    </Link>
  );
}
