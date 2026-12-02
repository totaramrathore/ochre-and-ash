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
import { formatAvailability, formatPrice } from "../../utils/formatters.js";

export default function AdminArtworksPage() {
  const queryClient = useQueryClient();

  useEffect(() => {
    document.title = "Artworks — Ochre & Ash Admin";
  }, []);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "artworks"],
    queryFn: () => api.get("/artworks?pageSize=50").then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/artworks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "artworks"] });
      queryClient.invalidateQueries({ queryKey: ["artworks"] });
    },
  });

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-heading">Artworks</h1>
          <p className="mt-1 text-sm text-body">Manage the pieces shown in the public gallery.</p>
        </div>
        <Link
          to="/admin/artworks/new"
          className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> New artwork
        </Link>
      </div>

      <div className="mt-8">
        {isLoading && <LoadingState rows={4} />}
        {isError && <ErrorState onRetry={refetch} />}
        {data && data.length === 0 && (
          <EmptyState title="No artworks yet" description="Add your first artwork to show it in the public gallery." />
        )}
        {data && data.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-border bg-surface-raised">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-border bg-surface text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Artist</th>
                  <th className="px-5 py-3">Availability</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.map((artwork) => (
                  <tr key={artwork.id}>
                    <td className="px-5 py-3 font-medium text-heading">{artwork.title}</td>
                    <td className="px-5 py-3 text-body">{artwork.artistName}</td>
                    <td className="px-5 py-3 text-body">{formatAvailability(artwork.availability)}</td>
                    <td className="px-5 py-3 text-body">{formatPrice(artwork.price)}</td>
                    <td className="px-5 py-3">
                      <StatusBadge published={artwork.isPublished} />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <Link to={`/admin/artworks/${artwork.id}`} className="text-muted hover:text-heading" aria-label={`Edit ${artwork.title}`}>
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <ConfirmDeleteButton label="artwork" onConfirm={() => deleteMutation.mutate(artwork.id)} />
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
