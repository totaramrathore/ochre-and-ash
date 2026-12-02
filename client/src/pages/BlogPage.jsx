import { useState} from "react"; 
import Container from "../components/ui/Container.jsx";
import PageHeader from "../components/ui/PageHeader.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import Pagination from "../components/ui/Pagination.jsx";
import BlogCard from "../components/blog/BlogCard.jsx";
import { useBlogPosts } from "../hooks/useBlog.js";
import { useCategories } from "../hooks/useCategories.js";
import { useDebouncedValue } from "../hooks/useDebouncedValue.js";
import { useFilteredPage } from "../hooks/useFilteredPage.js";
import { Search } from "lucide-react";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function BlogPage() {
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 350);
  const [page, setPage] = useFilteredPage(`${category}|${debouncedSearch}`);

  const { data: categories } = useCategories("BLOG");
  const { data, isLoading, isError, refetch } = useBlogPosts({
    page,
    pageSize: 6,
    category: category || undefined,
    search: debouncedSearch || undefined,
  });

  usePageMeta({ title: "Art journal", description: "Artist stories, technique, and notes from the studio and the gallery floor." });

  return (
    <>
      <PageHeader
        page="blog"
        eyebrow="Art journal"
        title="Writing from the gallery"
        description="Artist stories, technique, and notes from the studio and the gallery floor."
      />

      <section className="py-16">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              <CategoryPill active={!category} onClick={() => setCategory("")}>
                All
              </CategoryPill>
              {(categories || []).map((c) => (
                <CategoryPill key={c.id} active={category === c.slug} onClick={() => setCategory(c.slug)}>
                  {c.name}
                </CategoryPill>
              ))}
            </div>
            <label className="relative">
              <span className="sr-only">Search articles</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search articles…"
                className="w-full rounded-full border border-border bg-surface-raised py-2 pl-9 pr-4 text-sm outline-none focus:border-brass-dark sm:w-64"
              />
            </label>
          </div>

          <div className="mt-12">
            {isLoading && <LoadingState rows={6} />}
            {isError && <ErrorState onRetry={refetch} />}
            {data && data.data.length === 0 && (
              <EmptyState title="No articles found" description="Try a different category or search term." />
            )}
            {data && data.data.length > 0 && (
              <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
                {data.data.map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </div>

          {data?.meta && <Pagination page={data.meta.page} totalPages={data.meta.totalPages} onChange={setPage} />}
        </Container>
      </section>
    </>
  );
}

function CategoryPill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
        active ? "border-charcoal bg-charcoal text-white" : "border-border text-heading hover:border-charcoal"
      }`}
    >
      {children}
    </button>
  );
}
