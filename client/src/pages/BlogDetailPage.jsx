import { useParams, Link } from "react-router-dom";
import Container from "../components/ui/Container.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import BlogCard from "../components/blog/BlogCard.jsx";
import ResponsiveImage from "../components/ui/ResponsiveImage.jsx";
import { useBlogPost } from "../hooks/useBlog.js";
import { formatDate } from "../utils/formatters.js";
import NotFoundPage from "./NotFoundPage.jsx";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function BlogDetailPage() {
  const { slug } = useParams();
  const { data: post, isLoading, isError, error, refetch } = useBlogPost(slug);


  usePageMeta({
    title: post?.title,
    description: post?.excerpt,
    image: post?.coverImage,
    jsonLd: post && {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      datePublished: post.publishedAt,
      author: { "@type": "Person", name: post.authorName },
      description: post.excerpt,
    },
  });

  if (isLoading) return <Container className="py-24"><LoadingState rows={1} /></Container>;
  if (isError && error?.status === 404) return <NotFoundPage />;
  if (isError) return <Container className="py-24"><ErrorState onRetry={refetch} /></Container>;

  return (
    <article>
      <section className="border-b border-border bg-surface py-16">
        <Container className="max-w-3xl">
          <Link to="/blog" className="text-sm text-brass-dark hover:underline">
            ← Journal
          </Link>
          {post.categoryName && (
            <p className="mt-6 text-xs font-medium uppercase tracking-wide text-brass-dark">{post.categoryName}</p>
          )}
          <h1 className="mt-3 text-4xl font-medium leading-tight">{post.title}</h1>
          <p className="mt-4 text-sm text-muted">
            By {post.authorName} · {formatDate(post.publishedAt)}
          </p>
        </Container>
      </section>

      <section className="py-16">
        <Container className="max-w-3xl">
          <div className="aspect-16/9 overflow-hidden rounded-3xl bg-surface">
            <ResponsiveImage
              src={post.coverImage}
              alt={post.title}
              priority
              sizes="(min-width: 1024px) 768px, 100vw"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="prose-article mt-10 text-base text-body">
            {post.content.split("\n").map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>
        </Container>
      </section>

      {post.relatedPosts?.length > 0 && (
        <section className="border-t border-border bg-surface py-16">
          <Container>
            <h2 className="text-2xl font-medium">More from the journal</h2>
            <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
              {post.relatedPosts.map((p) => (
                <BlogCard key={p.id} post={p} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </article>
  );
}
