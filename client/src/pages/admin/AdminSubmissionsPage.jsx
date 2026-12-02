import { useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api.js";
import LoadingState from "../../components/ui/LoadingState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import ConfirmDeleteButton from "../../components/admin/ConfirmDeleteButton.jsx";
import { formatDate } from "../../utils/formatters.js";

const STATUS_STYLES = {
  NEW: "bg-brass/15 text-brass-dark",
  READ: "bg-muted/10 text-muted",
  ARCHIVED: "bg-black/5 text-muted",
};

export default function AdminSubmissionsPage() {
  const queryClient = useQueryClient();

  useEffect(() => {
    document.title = "Enquiries — Ochre & Ash Admin";
  }, []);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "submissions"],
    queryFn: () => api.get("/contact?pageSize=50").then((r) => r),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/contact/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "submissions"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/contact/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "submissions"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
  });

  const submissions = data?.data;

  return (
    <div>
      <h1 className="text-2xl font-medium text-heading">Enquiries</h1>
      <p className="mt-1 text-sm text-body">Enquiries submitted through the public contact form and artwork pages.</p>

      <div className="mt-8">
        {isLoading && <LoadingState rows={4} />}
        {isError && <ErrorState onRetry={refetch} />}
        {submissions && submissions.length === 0 && <EmptyState title="No enquiries yet" description="New enquiries will appear here." />}
        {submissions && submissions.length > 0 && (
          <div className="space-y-4">
            {submissions.map((s) => (
              <div key={s.id} className="rounded-2xl border border-border bg-surface-raised p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-heading">{s.name}</p>
                    <p className="text-sm text-muted">
                      {s.email}
                      {s.phone ? ` · ${s.phone}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <select
                      value={s.status}
                      onChange={(e) => statusMutation.mutate({ id: s.id, status: e.target.value })}
                      className={`rounded-full border-0 px-3 py-1 text-xs font-medium ${STATUS_STYLES[s.status]}`}
                    >
                      <option value="NEW">New</option>
                      <option value="READ">Read</option>
                      <option value="ARCHIVED">Archived</option>
                    </select>
                    <ConfirmDeleteButton label="enquiry" onConfirm={() => deleteMutation.mutate(s.id)} />
                  </div>
                </div>
                {(s.enquiryType || s.artworkOfInterest || s.budgetRange) && (
                  <p className="mt-3 text-xs text-muted">
                    {[s.enquiryType, s.artworkOfInterest && `Re: ${s.artworkOfInterest}`, s.budgetRange].filter(Boolean).join(" · ")}
                  </p>
                )}
                <p className="mt-3 text-sm leading-relaxed text-body">{s.message}</p>
                <p className="mt-3 text-xs text-muted">{formatDate(s.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
