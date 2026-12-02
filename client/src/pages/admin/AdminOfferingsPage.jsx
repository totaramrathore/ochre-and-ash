import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, X } from "lucide-react";
import { api, ApiRequestError } from "../../lib/api.js";
import LoadingState from "../../components/ui/LoadingState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import ConfirmDeleteButton from "../../components/admin/ConfirmDeleteButton.jsx";
import { OfferingIcon } from "../../utils/offeringIcons.jsx";
import { Field } from "../../components/admin/FormField.jsx";
import { inputClass, fieldErrorsFrom } from "../../components/admin/formHelpers.js";

const ICONS = ["brush", "palette", "compass", "gallery", "scroll", "frame"];
const emptyForm = { title: "", summary: "", description: "", icon: "home", isPublished: true };

export default function AdminOfferingsPage() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null); // null | "new" | service object
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");

  useEffect(() => {
    document.title = "Commissions — Ochre & Ash Admin";
  }, []);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "offerings"],
    queryFn: () => api.get("/offerings").then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/offerings/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "offerings"] }),
  });

  function openNew() {
    setForm(emptyForm);
    setErrors({});
    setFormError("");
    setEditing("new");
  }

  function openEdit(service) {
    setForm({
      title: service.title,
      summary: service.summary,
      description: service.description,
      icon: service.icon,
      isPublished: Boolean(service.isPublished),
    });
    setErrors({});
    setFormError("");
    setEditing(service);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (editing === "new") {
        await api.post("/offerings", form);
      } else {
        await api.patch(`/offerings/${editing.id}`, form);
      }
      queryClient.invalidateQueries({ queryKey: ["admin", "offerings"] });
      queryClient.invalidateQueries({ queryKey: ["offerings"] });
      setEditing(null);
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === "VALIDATION_ERROR") {
        setErrors(fieldErrorsFrom(err));
        setFormError("Please fix the highlighted fields.");
      } else {
        setFormError(err.message || "Could not save this offering.");
      }
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-medium text-heading">Commissions & services</h1>
          <p className="mt-1 text-sm text-body">Shown on the public Commissions page and homepage.</p>
        </div>
        <button onClick={openNew} className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-white hover:opacity-90">
          <Plus className="h-4 w-4" /> New offering
        </button>
      </div>

      {editing && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4 rounded-2xl border border-border bg-surface-raised p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-heading">{editing === "new" ? "New offering" : `Edit: ${editing.title}`}</h2>
            <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="text-muted hover:text-heading">
              <X className="h-4 w-4" />
            </button>
          </div>
          {formError && <p className="rounded-lg bg-error/10 px-4 py-2 text-sm text-error">{formError}</p>}

          <Field label="Title" error={errors.title}>
            <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className={inputClass()} required />
          </Field>
          <Field label="Summary" error={errors.summary}>
            <textarea rows={2} value={form.summary} onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))} className={inputClass()} required />
          </Field>
          <Field label="Description" error={errors.description}>
            <textarea rows={4} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className={inputClass()} required />
          </Field>
          <Field label="Icon">
            <select value={form.icon} onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))} className={inputClass()}>
              {ICONS.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm text-heading">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))} />
            Published
          </label>
          <div className="flex gap-3">
            <button type="submit" className="rounded-full bg-charcoal px-6 py-2.5 text-sm font-medium text-white">
              Save offering
            </button>
          </div>
        </form>
      )}

      <div className="mt-8">
        {isLoading && <LoadingState rows={3} />}
        {isError && <ErrorState onRetry={refetch} />}
        {data && (
          <div className="grid gap-4 sm:grid-cols-2">
            {data.map((service) => (
              <div key={service.id} className="flex items-start gap-4 rounded-2xl border border-border bg-surface-raised p-5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brass/15 text-brass-dark">
                  <OfferingIcon name={service.icon} className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-heading">{service.title}</p>
                  <p className="mt-1 text-sm text-body">{service.summary}</p>
                  {!service.isPublished && <span className="mt-2 inline-block rounded-full bg-muted/10 px-2 py-0.5 text-xs text-muted">Draft</span>}
                </div>
                <div className="flex flex-col gap-3">
                  <button onClick={() => openEdit(service)} aria-label="Edit" className="text-muted hover:text-heading">
                    <Pencil className="h-4 w-4" />
                  </button>
                  <ConfirmDeleteButton label="offering" onConfirm={() => deleteMutation.mutate(service.id)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

