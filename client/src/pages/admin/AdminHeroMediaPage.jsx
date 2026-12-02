import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, ArrowUp, ArrowDown, Image as ImageIcon, Video } from "lucide-react";
import { api, ApiRequestError } from "../../lib/api.js";
import LoadingState from "../../components/ui/LoadingState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import MediaUploadField from "../../components/admin/MediaUploadField.jsx";
import { Field } from "../../components/admin/FormField.jsx";
import { HERO_PAGES } from "../../utils/heroPages.js";

const emptyForm = { type: "IMAGE", url: "" };

export default function AdminHeroMediaPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(HERO_PAGES[0].key);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    document.title = "Hero backgrounds — Ochre & Ash Admin";
  }, []);

  const { data: slides, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "heroMedia", page],
    queryFn: () => api.get(`/hero-media?page=${page}`).then((r) => r.data),
  });

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: ["admin", "heroMedia", page] });
    queryClient.invalidateQueries({ queryKey: ["heroMedia", page] });
  }

  const createMutation = useMutation({
    mutationFn: (payload) => api.post("/hero-media", payload),
    onSuccess: () => {
      invalidate();
      setForm(emptyForm);
      setFormError("");
    },
    onError: (err) => setFormError(err instanceof ApiRequestError ? err.message : "Could not add this slide."),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...patch }) => api.patch(`/hero-media/${id}`, patch),
    onSuccess: invalidate,
  });

  const [deleteError, setDeleteError] = useState("");

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/hero-media/${id}`),
    onSuccess: () => {
      setDeleteError("");
      invalidate();
    },
    onError: (err) => setDeleteError(err instanceof ApiRequestError ? err.message : "Could not delete this slide."),
  });

  function handleAdd(e) {
    e.preventDefault();
    if (!form.url) {
      setFormError("Add an image or video first.");
      return;
    }
    const nextOrder = (slides || []).reduce((max, s) => Math.max(max, s.order), -1) + 1;
    createMutation.mutate({ page, type: form.type, url: form.url, order: nextOrder });
  }

  function moveSlide(slide, direction) {
    const ordered = [...(slides || [])].sort((a, b) => a.order - b.order);
    const index = ordered.findIndex((s) => s.id === slide.id);
    const swapWith = ordered[index + direction];
    if (!swapWith) return;
    updateMutation.mutate({ id: slide.id, order: swapWith.order });
    updateMutation.mutate({ id: swapWith.id, order: slide.order });
  }

  const ordered = [...(slides || [])].sort((a, b) => a.order - b.order);

  return (
    <div>
      <h1 className="text-2xl font-medium text-heading">Hero backgrounds</h1>
      <p className="mt-1 text-sm text-body">
        Add two or more images (or short video clips) to a page and they'll rotate automatically.
        Add just one for a static background, or none to use the page's plain default.
      </p>

      <div className="mt-6 flex flex-wrap gap-2">
        {HERO_PAGES.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setPage(p.key)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              page === p.key ? "border-charcoal bg-charcoal text-white" : "border-border text-heading hover:border-charcoal"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {HERO_PAGES.find((p) => p.key === page)?.note && (
        <p className="mt-4 rounded-lg bg-brass/10 px-4 py-3 text-sm text-brass-dark">
          {HERO_PAGES.find((p) => p.key === page).note}
        </p>
      )}

      <form onSubmit={handleAdd} className="mt-8 space-y-4 rounded-2xl border border-border bg-surface-raised p-6">
        <h2 className="font-medium text-heading">Add a slide to “{HERO_PAGES.find((p) => p.key === page)?.label}”</h2>
        {formError && <p role="alert" className="rounded-lg bg-error/10 px-4 py-2 text-sm text-error">{formError}</p>}

        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm text-heading">
            <input type="radio" checked={form.type === "IMAGE"} onChange={() => setForm((f) => ({ ...f, type: "IMAGE" }))} />
            Image
          </label>
          <label className="flex items-center gap-2 text-sm text-heading">
            <input type="radio" checked={form.type === "VIDEO"} onChange={() => setForm((f) => ({ ...f, type: "VIDEO" }))} />
            Video
          </label>
        </div>

        <Field label={form.type === "VIDEO" ? "Video" : "Image"}>
          <MediaUploadField value={form.url} onChange={(url) => setForm((f) => ({ ...f, url }))} mediaType={form.type} />
        </Field>

        <button
          type="submit"
          disabled={createMutation.isPending}
          className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:opacity-60"
        >
          <Plus className="h-4 w-4" /> Add slide
        </button>
      </form>

      <div className="mt-8">
        {deleteError && <p role="alert" className="mb-4 rounded-lg bg-error/10 px-4 py-3 text-sm text-error">{deleteError}</p>}
        {isLoading && <LoadingState rows={2} />}
        {isError && <ErrorState onRetry={refetch} />}
        {ordered.length === 0 && !isLoading && !isError && (
          <EmptyState title="No background configured" description="This page currently shows its plain default background." />
        )}
        {ordered.length > 0 && (
          <ul className="space-y-3">
            {ordered.map((slide, i) => (
              <li key={slide.id} className="flex items-center gap-4 rounded-2xl border border-border bg-surface-raised p-4">
                <div className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-surface">
                  {slide.type === "VIDEO" ? (
                    <video src={slide.url} className="h-full w-full object-cover" muted />
                  ) : (
                    <img src={slide.url} alt="" className="h-full w-full object-cover" />
                  )}
                </div>

                <div className="flex flex-1 items-center gap-2 text-sm text-body">
                  {slide.type === "VIDEO" ? <Video className="h-4 w-4" /> : <ImageIcon className="h-4 w-4" />}
                  {slide.type === "VIDEO" ? "Video" : "Image"}
                </div>

                <label className="flex items-center gap-2 text-sm text-heading">
                  <input
                    type="checkbox"
                    checked={slide.isActive}
                    onChange={(e) => updateMutation.mutate({ id: slide.id, isActive: e.target.checked })}
                  />
                  Active
                </label>

                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => moveSlide(slide, -1)}
                    disabled={i === 0}
                    aria-label="Move earlier"
                    className="rounded-lg p-1.5 text-muted hover:bg-black/5 disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveSlide(slide, 1)}
                    disabled={i === ordered.length - 1}
                    aria-label="Move later"
                    className="rounded-lg p-1.5 text-muted hover:bg-black/5 disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => deleteMutation.mutate(slide.id)}
                  aria-label="Delete slide"
                  className="rounded-lg p-1.5 text-muted hover:bg-error/10 hover:text-error"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
