import Container from "../ui/Container.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import LoadingState from "../ui/LoadingState.jsx";
import ErrorState from "../ui/ErrorState.jsx";
import BlogCard from "../blog/BlogCard.jsx";
import { useBlogPosts } from "../../hooks/useBlog.js";

export default function LatestArticles() {
  const { data, isLoading, isError, refetch } = useBlogPosts({ pageSize: 3 });

  if (isLoading) return <Container className="py-24"><LoadingState rows={3} /></Container>;
  if (isError) return <Container className="py-24"><ErrorState onRetry={refetch} /></Container>;
  if (!data || data.data.length === 0) return null;

  return (
    <section className="py-24">
      <Container>
        <SectionHeading
          eyebrow="From the journal"
          title="Artist stories, technique, and studio notes"
          description="Long-form writing on the artists we represent and how their work actually gets made."
        />
        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {data.data.map((post) => (
            <BlogCard key={post.id} post={post} />
          ))}
        </div>
      </Container>
    </section>
  );
}
