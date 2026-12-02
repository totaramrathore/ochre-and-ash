import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil } from "lucide-react";
import { api } from "../../lib/api.js";
import LoadingState from "../../components/ui/LoadingState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import ConfirmDeleteButton from "../../components/admin/ConfirmDeleteButton.jsx";
import StatusBadge from "../../components/admin/StatusBadge.jsx";
import { formatDate } from "../../utils/formatters.js";

export default function AdminBlogPage() {
  const queryClient = useQueryClient();

  useEffect(() => {
    document.title = "Articles — Ochre & Ash Admin";
  }, []);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "blog"],
    queryFn: () => api.get("/blog?pageSize=50").then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/blog/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "blog"] }),
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-heading">Articles</h1>
          <p className="mt-1 text-sm text-body">Manage the studio journal.</p>
        </div>
        <Link to="/admin/blog/new" className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-white hover:opacity-90">
          <Plus className="h-4 w-4" /> New article
        </Link>
      </div>

      <div className="mt-8">
        {isLoading && <LoadingState rows={4} />}
        {isError && <ErrorState onRetry={refetch} />}
        {data && data.length === 0 && <EmptyState title="No articles yet" description="Publish your first journal entry." />}
        {data && data.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-border bg-surface-raised">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Author</th>
                  <th className="px-5 py-3">Published</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.map((post) => (
                  <tr key={post.id}>
                    <td className="px-5 py-3 font-medium text-heading">{post.title}</td>
                    <td className="px-5 py-3 text-body">{post.authorName}</td>
                    <td className="px-5 py-3 text-body">{formatDate(post.publishedAt)}</td>
                    <td className="px-5 py-3">
                      <StatusBadge published={post.isPublished} />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <Link to={`/admin/blog/${post.id}`} className="text-muted hover:text-heading" aria-label="Edit">
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <ConfirmDeleteButton label="article" onConfirm={() => deleteMutation.mutate(post.id)} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
