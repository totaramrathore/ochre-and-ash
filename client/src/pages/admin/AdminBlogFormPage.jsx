import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api, ApiRequestError } from "../../lib/api.js";
import LoadingState from "../../components/ui/LoadingState.jsx";
import ImageUploadField from "../../components/admin/ImageUploadField.jsx";
import { Field } from "../../components/admin/FormField.jsx";
import { inputClass, fieldErrorsFrom } from "../../components/admin/formHelpers.js";

const emptyForm = { title: "", excerpt: "", content: "", coverImage: "", categoryId: "", isPublished: true };

function toFormState(existing) {
  return {
    title: existing.title,
    excerpt: existing.excerpt,
    content: existing.content,
    coverImage: existing.coverImage,
    categoryId: existing.categoryId || "",
    isPublished: Boolean(existing.isPublished),
  };
}

// Fetches the article being edited (if any), then hands it to the form, which
// derives its initial state once. Keying by id gives a fresh form per record.
export default function AdminBlogFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id && id !== "new");

  const { data: existing, isLoading } = useQuery({
    queryKey: ["admin", "blog", id],
    queryFn: () => api.get(`/blog/${id}`).then((r) => r.data),
    enabled: isEditing,
  });

  useEffect(() => {
    document.title = isEditing ? "Edit article — Ochre & Ash Admin" : "New article — Ochre & Ash Admin";
  }, [isEditing]);

  if (isEditing && isLoading) return <LoadingState rows={1} />;
  return <BlogPostForm key={existing?.id ?? "new"} id={id} isEditing={isEditing} existing={existing} />;
}

function BlogPostForm({ id, isEditing, existing }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState(() => (existing ? toFormState(existing) : emptyForm));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { data: categories } = useQuery({ queryKey: ["categories", "BLOG"], queryFn: () => api.get("/categories?type=BLOG").then((r) => r.data) });

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setFormError("");

    const payload = { ...form, categoryId: form.categoryId || null };

    try {
      if (isEditing) {
        await api.patch(`/blog/${id}`, payload);
      } else {
        await api.post("/blog", payload);
      }
      queryClient.invalidateQueries({ queryKey: ["admin", "blog"] });
      queryClient.invalidateQueries({ queryKey: ["blog"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "blog", id] });
      navigate("/admin/blog");
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === "VALIDATION_ERROR") {
        setErrors(fieldErrorsFrom(err));
        setFormError("Please fix the highlighted fields.");
      } else {
        setFormError(err.message || "Something went wrong saving this article.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-medium text-heading">{isEditing ? "Edit article" : "New article"}</h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {formError && <p className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">{formError}</p>}

        <Field label="Title" error={errors.title}>
          <input value={form.title} onChange={(e) => update("title", e.target.value)} className={inputClass()} required />
        </Field>
        <Field label="Excerpt" error={errors.excerpt}>
          <textarea rows={2} value={form.excerpt} onChange={(e) => update("excerpt", e.target.value)} className={inputClass()} required />
        </Field>
        <Field label="Cover image" error={errors.coverImage}>
          <ImageUploadField value={form.coverImage} onChange={(url) => update("coverImage", url)} />
        </Field>
        <Field label="Category">
          <select value={form.categoryId} onChange={(e) => update("categoryId", e.target.value)} className={inputClass()}>
            <option value="">None</option>
            {(categories || []).map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Content" error={errors.content}>
          <textarea rows={10} value={form.content} onChange={(e) => update("content", e.target.value)} className={inputClass()} required />
        </Field>
        <label className="flex items-center gap-2 text-sm text-heading">
          <input type="checkbox" checked={form.isPublished} onChange={(e) => update("isPublished", e.target.checked)} />
          Published
        </label>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={submitting} className="rounded-full bg-charcoal px-6 py-3 text-sm font-medium text-white disabled:opacity-60">
            {submitting ? "Saving…" : isEditing ? "Save changes" : "Publish article"}
          </button>
          <button type="button" onClick={() => navigate("/admin/blog")} className="rounded-full border border-border px-6 py-3 text-sm font-medium text-heading">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

