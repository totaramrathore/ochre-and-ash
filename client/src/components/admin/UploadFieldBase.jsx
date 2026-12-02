import { useRef, useState } from "react";
import { UploadCloud, Loader2 } from "lucide-react";
import { api, ApiRequestError } from "../../lib/api.js";

// Shared implementation behind ImageUploadField and MediaUploadField: lets an
// admin either paste a URL or upload a file, which is sent to `endpoint` and
// whose returned `url` becomes the field's value. The two callers differ only
// in which file types/size are allowed and how the current value previews.
export default function UploadFieldBase({
  value,
  onChange,
  endpoint,
  accept,
  allowedTypes,
  maxBytes,
  sizeErrorMessage,
  typeErrorMessage,
  placeholder = "https://…",
  renderPreview,
}) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow re-selecting the same file later
    if (!file) return;

    setError("");

    if (!allowedTypes.includes(file.type)) {
      setError(typeErrorMessage);
      return;
    }
    if (file.size > maxBytes) {
      setError(sizeErrorMessage);
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setUploading(true);
    try {
      const res = await api.upload(endpoint, formData);
      onChange(res.data.url);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-border bg-surface-raised px-4 py-2.5 text-sm outline-none focus:border-brass-dark"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex shrink-0 items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-heading hover:bg-black/5 disabled:opacity-60"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
          {uploading ? "Uploading…" : "Upload"}
        </button>
        <input ref={fileInputRef} type="file" accept={accept} onChange={handleFileChange} className="hidden" />
      </div>

      {error && <p className="mt-1 text-xs text-error">{error}</p>}

      {value && renderPreview(value)}
    </div>
  );
}
