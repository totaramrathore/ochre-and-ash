import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";
import { api, ApiRequestError } from "../../lib/api.js";
import LoadingState from "../../components/ui/LoadingState.jsx";
import ImageUploadField from "../../components/admin/ImageUploadField.jsx";
import { Field } from "../../components/admin/FormField.jsx";
import { inputClass, fieldErrorsFrom } from "../../components/admin/formHelpers.js";

const emptyArtwork = {
  title: "",
  artistId: "",
  categoryId: "",
  collectionId: "",
  medium: "",
  style: "",
  dimensions: "",
  year: new Date().getFullYear(),
  price: "",
  stock: 1,
  availability: "AVAILABLE",
  summary: "",
  description: "",
  coverImage: "",
  isFeatured: false,
  isPublished: true,
  images: [],
};

function toFormState(existing) {
  return {
    title: existing.title,
    artistId: existing.artistId,
    categoryId: existing.categoryId || "",
    collectionId: existing.collectionId || "",
    medium: existing.medium,
    style: existing.style || "",
    dimensions: existing.dimensions || "",
    year: existing.year,
    price: existing.price ?? "",
    stock: existing.stock ?? 1,
    availability: existing.availability,
    summary: existing.summary,
    description: existing.description,
    coverImage: existing.coverImage,
    isFeatured: Boolean(existing.isFeatured),
    isPublished: Boolean(existing.isPublished),
    images: existing.images.map((img) => ({ url: img.url, altText: img.altText })),
  };
}

// Fetches the artwork being edited (if any), then hands it to the form, which
// derives its initial state once. Keying by id gives a fresh form per record.
export default function AdminArtworkFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id && id !== "new");

  const { data: existing, isLoading } = useQuery({
    queryKey: ["admin", "artworks", id],
    queryFn: () => api.get(`/artworks/${id}`).then((r) => r.data),
    enabled: isEditing,
  });

  useEffect(() => {
    document.title = isEditing ? "Edit artwork — Ochre & Ash Admin" : "New artwork — Ochre & Ash Admin";
  }, [isEditing]);

  if (isEditing && isLoading) return <LoadingState rows={1} />;
  return <ArtworkForm key={existing?.id ?? "new"} id={id} isEditing={isEditing} existing={existing} />;
}

function ArtworkForm({ id, isEditing, existing }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [form, setForm] = useState(() => (existing ? toFormState(existing) : emptyArtwork));
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const { data: artists } = useQuery({ queryKey: ["artists", "admin-list"], queryFn: () => api.get("/artists").then((r) => r.data) });
  const { data: categories } = useQuery({ queryKey: ["categories", "ARTWORK"], queryFn: () => api.get("/categories?type=ARTWORK").then((r) => r.data) });
  const { data: collections } = useQuery({ queryKey: ["collections", "admin-list"], queryFn: () => api.get("/collections").then((r) => r.data) });

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function updateImage(index, field, value) {
    setForm((f) => {
      const images = [...f.images];
      images[index] = { ...images[index], [field]: value };
      return { ...f, images };
    });
  }

  function addImage() {
    setForm((f) => ({ ...f, images: [...f.images, { url: "", altText: "" }] }));
  }

  function removeImage(index) {
    setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== index) }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setFormError("");

    const payload = {
      ...form,
      style: form.style || null,
      dimensions: form.dimensions || null,
      price: form.price === "" ? null : Number(form.price),
      stock: Number(form.stock) || 0,
      categoryId: form.categoryId || null,
      collectionId: form.collectionId || null,
      images: form.images.filter((img) => img.url && img.altText),
    };

    try {
      if (isEditing) {
        await api.patch(`/artworks/${id}`, payload);
      } else {
        await api.post("/artworks", payload);
      }
      queryClient.invalidateQueries({ queryKey: ["admin", "artworks"] });
      queryClient.invalidateQueries({ queryKey: ["artworks"] });
      queryClient.invalidateQueries({ queryKey: ["artists"] });
      queryClient.invalidateQueries({ queryKey: ["collections"] });
      navigate("/admin/artworks");
    } catch (err) {
      if (err instanceof ApiRequestError && err.code === "VALIDATION_ERROR") {
        setErrors(fieldErrorsFrom(err));
        setFormError("Please fix the highlighted fields.");
      } else {
        setFormError(err.message || "Something went wrong saving this artwork.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-medium text-heading">{isEditing ? "Edit artwork" : "New artwork"}</h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {formError && <p role="alert" className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">{formError}</p>}

        <Field label="Title" error={errors.title}>
          <input value={form.title} onChange={(e) => update("title", e.target.value)} className={inputClass()} required />
        </Field>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Artist" error={errors.artistId}>
            <select value={form.artistId} onChange={(e) => update("artistId", e.target.value)} className={inputClass()} required>
              <option value="">Select an artist</option>
              {(artists || []).map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Category" error={errors.categoryId}>
            <select value={form.categoryId} onChange={(e) => update("categoryId", e.target.value)} className={inputClass()}>
              <option value="">None</option>
              {(categories || []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Medium" error={errors.medium}>
            <input value={form.medium} onChange={(e) => update("medium", e.target.value)} className={inputClass()} placeholder="e.g. Oil on canvas" required />
          </Field>
          <Field label="Style" error={errors.style}>
            <input value={form.style} onChange={(e) => update("style", e.target.value)} className={inputClass()} placeholder="e.g. Abstract" />
          </Field>
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          <Field label="Dimensions" error={errors.dimensions}>
            <input value={form.dimensions} onChange={(e) => update("dimensions", e.target.value)} className={inputClass()} placeholder="24 x 36 in" />
          </Field>
          <Field label="Year" error={errors.year}>
            <input type="number" value={form.year} onChange={(e) => update("year", Number(e.target.value))} className={inputClass()} required />
          </Field>
          <Field label="Price (USD, blank = on enquiry)" error={errors.price}>
            <input type="number" min="0" value={form.price} onChange={(e) => update("price", e.target.value)} className={inputClass()} />
          </Field>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Availability" error={errors.availability}>
            <select
              value={form.availability}
              onChange={(e) => {
                const value = e.target.value;
                update("availability", value);
                // Keep inventory consistent: sold = none left, available = at least one.
                if (value === "SOLD") update("stock", 0);
                else if (value === "AVAILABLE" && Number(form.stock) <= 0) update("stock", 1);
              }}
              className={inputClass()}
            >
              <option value="AVAILABLE">Available</option>
              <option value="SOLD">Sold</option>
              <option value="NOT_FOR_SALE">Not for sale</option>
            </select>
          </Field>
          <Field label="Stock (units available)" error={errors.stock}>
            <input
              type="number"
              min="0"
              value={form.stock}
              onChange={(e) => {
                const n = Number(e.target.value);
                update("stock", e.target.value === "" ? "" : n);
                if (n <= 0 && form.availability === "AVAILABLE") update("availability", "SOLD");
                else if (n > 0 && form.availability === "SOLD") update("availability", "AVAILABLE");
              }}
              className={inputClass()}
            />
          </Field>
          <Field label="Collection" error={errors.collectionId}>
            <select value={form.collectionId} onChange={(e) => update("collectionId", e.target.value)} className={inputClass()}>
              <option value="">None</option>
              {(collections || []).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Cover image" error={errors.coverImage}>
          <ImageUploadField value={form.coverImage} onChange={(url) => update("coverImage", url)} />
        </Field>

        <Field label="Short summary" error={errors.summary}>
          <textarea value={form.summary} onChange={(e) => update("summary", e.target.value)} className={inputClass()} rows={2} required />
        </Field>

        <Field label="Full description" error={errors.description}>
          <textarea value={form.description} onChange={(e) => update("description", e.target.value)} className={inputClass()} rows={6} required />
        </Field>

        <div className="flex gap-8">
          <label className="flex items-center gap-2 text-sm text-heading">
            <input type="checkbox" checked={form.isFeatured} onChange={(e) => update("isFeatured", e.target.checked)} />
            Featured on homepage
          </label>
          <label className="flex items-center gap-2 text-sm text-heading">
            <input type="checkbox" checked={form.isPublished} onChange={(e) => update("isPublished", e.target.checked)} />
            Published
          </label>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-heading">Additional images</h2>
            <button type="button" onClick={addImage} className="flex items-center gap-1 text-sm text-brass-dark hover:underline">
              <Plus className="h-4 w-4" /> Add image
            </button>
          </div>
          <div className="mt-3 space-y-5">
            {form.images.map((img, i) => (
              <div key={i} className="rounded-xl border border-border p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-1 space-y-3">
                    <ImageUploadField value={img.url} onChange={(url) => updateImage(i, "url", url)} />
                    <input
                      value={img.altText}
                      onChange={(e) => updateImage(i, "altText", e.target.value)}
                      placeholder="Describe this image (alt text)"
                      className={inputClass()}
                    />
                  </div>
                  <button type="button" onClick={() => removeImage(i)} aria-label="Remove image" className="text-muted hover:text-error">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
            {form.images.length === 0 && <p className="text-sm text-muted">No additional images added yet.</p>}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={submitting} className="rounded-full bg-charcoal px-6 py-3 text-sm font-medium text-white disabled:opacity-60">
            {submitting ? "Saving…" : isEditing ? "Save changes" : "Create artwork"}
          </button>
          <button type="button" onClick={() => navigate("/admin/artworks")} className="rounded-full border border-border px-6 py-3 text-sm font-medium text-heading">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
