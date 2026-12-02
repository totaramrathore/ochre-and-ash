import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, X } from "lucide-react";
import { api, ApiRequestError } from "../../lib/api.js";
import LoadingState from "../../components/ui/LoadingState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import ConfirmDeleteButton from "../../components/admin/ConfirmDeleteButton.jsx";
import Rating from "../../components/ui/Rating.jsx";
import { Field } from "../../components/admin/FormField.jsx";
import { inputClass, fieldErrorsFrom } from "../../components/admin/formHelpers.js";

const emptyForm = { clientName: "", clientRole: "", quote: "", rating: 5, isPublished: true };

export default function AdminTestimonialsPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  useEffect(() => {
    document.title = "Testimonials — Ochre & Ash Admin";
  }, []);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "testimonials"],
    queryFn: () => api.get("/testimonials").then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/testimonials/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "testimonials"] }),
  });

  function openNew() {
    setForm(emptyForm);
    setErrors({});
    setFormError("");
    setEditing("new");
  }

  function openEdit(t) {
    setForm({ clientName: t.clientName, clientRole: t.clientRole || "", quote: t.quote, rating: t.rating, isPublished: Boolean(t.isPublished) });
    setErrors({});
    setFormError("");
    setEditing(t);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editing === "new") {
        await api.post("/testimonials", form);
      } else {
        await api.patch(`/testimonials/${editing.id}`, form);
      }
      queryClient.invalidateQueries({ queryKey: ["admin", "testimonials"] });
      queryClient.invalidateQueries({ queryKey: ["testimonials"] });
      setEditing(null);
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === "VALIDATION_ERROR") {
        setErrors(fieldErrorsFrom(err));
        setFormError("Please fix the highlighted fields.");
      } else {
        setFormError(err.message || "Could not save this testimonial.");
      }
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-heading">Testimonials</h1>
          <p className="mt-1 text-sm text-body">Shown on the homepage.</p>
        </div>
        <button onClick={openNew} className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-white hover:opacity-90">
          <Plus className="h-4 w-4" /> New testimonial
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-2xl border border-border bg-surface-raised p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-heading">{editing === "new" ? "New testimonial" : `Edit: ${editing.clientName}`}</h2>
            <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="text-muted hover:text-heading">
              <X className="h-4 w-4" />
            </button>
          </div>
          {formError && <p className="rounded-lg bg-error/10 px-4 py-2 text-sm text-error">{formError}</p>}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Client name" error={errors.clientName}>
              <input value={form.clientName} onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))} className={inputClass()} required />
            </Field>
            <Field label="Client role">
              <input value={form.clientRole} onChange={(e) => setForm((f) => ({ ...f, clientRole: e.target.value }))} className={inputClass()} />
            </Field>
          </div>
          <Field label="Quote" error={errors.quote}>
            <textarea rows={3} value={form.quote} onChange={(e) => setForm((f) => ({ ...f, quote: e.target.value }))} className={inputClass()} required />
          </Field>
          <Field label="Rating (1–5)">
            <input type="number" min="1" max="5" value={form.rating} onChange={(e) => setForm((f) => ({ ...f, rating: Number(e.target.value) }))} className={inputClass()} />
          </Field>
          <label className="flex items-center gap-2 text-sm text-heading">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))} />
            Published
          </label>
          <button type="submit" className="rounded-full bg-charcoal px-6 py-2.5 text-sm font-medium text-white">
            Save testimonial
          </button>
        </form>
      )}

      <div className="mt-8">
        {isLoading && <LoadingState rows={3} />}
        {isError && <ErrorState onRetry={refetch} />}
        {data && (
          <div className="grid gap-4 sm:grid-cols-2">
            {data.map((t) => (
              <div key={t.id} className="rounded-2xl border border-border bg-surface-raised p-5">
                <div className="flex items-start justify-between">
                  <Rating value={t.rating} />
                  <div className="flex gap-3">
                    <button onClick={() => openEdit(t)} aria-label="Edit" className="text-muted hover:text-heading">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <ConfirmDeleteButton label="testimonial" onConfirm={() => deleteMutation.mutate(t.id)} />
                  </div>
                </div>
                <p className="mt-3 text-sm text-body">&ldquo;{t.quote}&rdquo;</p>
                <p className="mt-3 text-sm font-medium text-heading">
                  {t.clientName}
                  {t.clientRole && <span className="font-normal text-muted">, {t.clientRole}</span>}
                </p>
                {!t.isPublished && <span className="mt-2 inline-block rounded-full bg-muted/10 px-2 py-0.5 text-xs text-muted">Draft</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

