import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, X } from "lucide-react";
import { api, ApiRequestError } from "../../lib/api.js";
import LoadingState from "../../components/ui/LoadingState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import ConfirmDeleteButton from "../../components/admin/ConfirmDeleteButton.jsx";
import ImageUploadField from "../../components/admin/ImageUploadField.jsx";
import { Field } from "../../components/admin/FormField.jsx";
import { inputClass, fieldErrorsFrom } from "../../components/admin/formHelpers.js";

const emptyForm = { title: "", description: "", coverImage: "", isFeatured: false, isPublished: true };

export default function AdminCollectionsPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  useEffect(() => {
    document.title = "Collections — Ochre & Ash Admin";
  }, []);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "collections"],
    queryFn: () => api.get("/collections").then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/collections/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "collections"] });
      queryClient.invalidateQueries({ queryKey: ["collections"] });
    },
  });

  function openNew() {
    setForm(emptyForm);
    setErrors({});
    setFormError("");
    setEditing("new");
  }

  function openEdit(collection) {
    setForm({
      title: collection.title,
      description: collection.description,
      coverImage: collection.coverImage,
      isFeatured: Boolean(collection.isFeatured),
      isPublished: Boolean(collection.isPublished),
    });
    setErrors({});
    setFormError("");
    setEditing(collection);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editing === "new") {
        await api.post("/collections", form);
      } else {
        await api.patch(`/collections/${editing.id}`, form);
      }
      queryClient.invalidateQueries({ queryKey: ["admin", "collections"] });
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      setEditing(null);
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === "VALIDATION_ERROR") {
        setErrors(fieldErrorsFrom(err));
        setFormError("Please fix the highlighted fields.");
      } else {
        setFormError(err.message || "Could not save this collection.");
      }
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-heading">Collections</h1>
          <p className="mt-1 text-sm text-body">Series and themed groupings. Assign artworks to a collection from the artwork form.</p>
        </div>
        <button onClick={openNew} className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-white hover:opacity-90">
          <Plus className="h-4 w-4" /> New collection
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-2xl border border-border bg-surface-raised p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-heading">{editing === "new" ? "New collection" : `Edit: ${editing.title}`}</h2>
            <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="text-muted hover:text-heading">
              <X className="h-4 w-4" />
            </button>
          </div>
          {formError && <p role="alert" className="rounded-lg bg-error/10 px-4 py-2 text-sm text-error">{formError}</p>}

          <Field label="Title" error={errors.title}>
            <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className={inputClass()} required />
          </Field>
          <Field label="Description" error={errors.description}>
            <textarea rows={4} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className={inputClass()} required />
          </Field>
          <Field label="Cover image" error={errors.coverImage}>
            <ImageUploadField value={form.coverImage} onChange={(url) => setForm((f) => ({ ...f, coverImage: url }))} />
          </Field>
          <div className="flex gap-8">
            <label className="flex items-center gap-2 text-sm text-heading">
              <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))} />
              Featured
            </label>
            <label className="flex items-center gap-2 text-sm text-heading">
              <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))} />
              Published
            </label>
          </div>
          <button type="submit" className="rounded-full bg-charcoal px-6 py-2.5 text-sm font-medium text-white">
            Save collection
          </button>
        </form>
      )}

      <div className="mt-8">
        {isLoading && <LoadingState rows={3} />}
        {isError && <ErrorState onRetry={refetch} />}
        {data && (
          <div className="grid gap-4 sm:grid-cols-2">
            {data.map((collection) => (
              <div key={collection.id} className="flex items-start gap-4 rounded-2xl border border-border bg-surface-raised p-5">
                <img src={collection.coverImage} alt="" className="h-14 w-20 shrink-0 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-heading">{collection.title}</p>
                  <div className="mt-2 flex gap-2">
                    {collection.isFeatured && <span className="rounded-full bg-brass/15 px-2 py-0.5 text-xs text-brass-dark">Featured</span>}
                    {!collection.isPublished && <span className="rounded-full bg-muted/10 px-2 py-0.5 text-xs text-muted">Draft</span>}
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <button onClick={() => openEdit(collection)} aria-label={`Edit ${collection.title}`} className="text-muted hover:text-heading">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <ConfirmDeleteButton label="collection" onConfirm={() => deleteMutation.mutate(collection.id)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
