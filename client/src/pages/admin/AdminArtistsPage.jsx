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

const emptyForm = { name: "", bio: "", statement: "", specialties: "", profileImage: "", isPublished: true };

export default function AdminArtistsPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null); // null | "new" | artist object
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    document.title = "Artists — Ochre & Ash Admin";
  }, []);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "artists"],
    queryFn: () => api.get("/artists").then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/artists/${id}`),
    onSuccess: () => {
      setDeleteError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "artists"] });
      queryClient.invalidateQueries({ queryKey: ["artists"] });
    },
    onError: (err) => setDeleteError(err.message || "Could not delete this artist."),
  });

  function openNew() {
    setForm(emptyForm);
    setErrors({});
    setFormError("");
    setEditing("new");
  }

  function openEdit(artist) {
    setForm({
      name: artist.name,
      bio: artist.bio,
      statement: artist.statement || "",
      specialties: artist.specialties || "",
      profileImage: artist.profileImage,
      isPublished: Boolean(artist.isPublished),
    });
    setErrors({});
    setFormError("");
    setEditing(artist);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = { ...form, statement: form.statement || null, specialties: form.specialties || null };
    try {
      if (editing === "new") {
        await api.post("/artists", payload);
      } else {
        await api.patch(`/artists/${editing.id}`, payload);
      }
      queryClient.invalidateQueries({ queryKey: ["admin", "artists"] });
      queryClient.invalidateQueries({ queryKey: ["artists"] });
      setEditing(null);
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === "VALIDATION_ERROR") {
        setErrors(fieldErrorsFrom(err));
        setFormError("Please fix the highlighted fields.");
      } else {
        setFormError(err.message || "Could not save this artist.");
      }
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-heading">Artists</h1>
          <p className="mt-1 text-sm text-body">The roster shown on the public Artists page.</p>
        </div>
        <button onClick={openNew} className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-white hover:opacity-90">
          <Plus className="h-4 w-4" /> New artist
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-2xl border border-border bg-surface-raised p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-heading">{editing === "new" ? "New artist" : `Edit: ${editing.name}`}</h2>
            <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="text-muted hover:text-heading">
              <X className="h-4 w-4" />
            </button>
          </div>
          {formError && <p role="alert" className="rounded-lg bg-error/10 px-4 py-2 text-sm text-error">{formError}</p>}

          <Field label="Name" error={errors.name}>
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} className={inputClass()} required />
          </Field>
          <Field label="Specialties (short line)" error={errors.specialties}>
            <input value={form.specialties} onChange={(e) => setForm((f) => ({ ...f, specialties: e.target.value }))} className={inputClass()} placeholder="e.g. Oil, Portraiture" />
          </Field>
          <Field label="Biography" error={errors.bio}>
            <textarea rows={4} value={form.bio} onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))} className={inputClass()} required />
          </Field>
          <Field label="Artist statement (optional)" error={errors.statement}>
            <textarea rows={3} value={form.statement} onChange={(e) => setForm((f) => ({ ...f, statement: e.target.value }))} className={inputClass()} />
          </Field>
          <Field label="Profile image" error={errors.profileImage}>
            <ImageUploadField value={form.profileImage} onChange={(url) => setForm((f) => ({ ...f, profileImage: url }))} />
          </Field>
          <label className="flex items-center gap-2 text-sm text-heading">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))} />
            Published
          </label>
          <button type="submit" className="rounded-full bg-charcoal px-6 py-2.5 text-sm font-medium text-white">
            Save artist
          </button>
        </form>
      )}

      {deleteError && <p role="alert" className="mt-6 rounded-lg bg-error/10 px-4 py-3 text-sm text-error">{deleteError}</p>}

      <div className="mt-8">
        {isLoading && <LoadingState rows={3} />}
        {isError && <ErrorState onRetry={refetch} />}
        {data && (
          <div className="grid gap-4 sm:grid-cols-2">
            {data.map((artist) => (
              <div key={artist.id} className="flex items-start gap-4 rounded-2xl border border-border bg-surface-raised p-5">
                <img src={artist.profileImage} alt="" className="h-14 w-14 shrink-0 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-heading">{artist.name}</p>
                  {artist.specialties && <p className="mt-1 text-sm text-body">{artist.specialties}</p>}
                  {!artist.isPublished && <span className="mt-2 inline-block rounded-full bg-muted/10 px-2 py-0.5 text-xs text-muted">Draft</span>}
                </div>
                <div className="flex flex-col gap-3">
                  <button onClick={() => openEdit(artist)} aria-label={`Edit ${artist.name}`} className="text-muted hover:text-heading">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <ConfirmDeleteButton label="artist" onConfirm={() => deleteMutation.mutate(artist.id)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
