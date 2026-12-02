import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";

export default function BlobUploadFieldBase({
  value,
  onChange,
  placeholder,
  blobEndpoint,
  accept,
  allowedTypes,
  maxBytes,
  typeErrorMessage,
  sizeErrorMessage,
  renderPreview,
}) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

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

    const extension = file.name.includes(".")
      ? file.name.slice(file.name.lastIndexOf(".")).toLowerCase()
      : "";

    const token = localStorage.getItem("vo_token");

    if (!token) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    setUploading(true);

    try {
      const blob = await upload(
        `gallery/${crypto.randomUUID()}${extension}`,
        file,
        {
          access: "public",
          handleUploadUrl: blobEndpoint,
          clientPayload: JSON.stringify({ token }),
        }
      );

      onChange(blob.url);
    } catch (err) {
      setError(err?.message || "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-3">
      <input
        type="url"
        value={value || ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
      />

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={fileRef}
          type="file"
          accept={accept}
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="rounded-lg border border-border px-4 py-2 text-sm disabled:opacity-50"
        >
          {uploading ? "Uploading..." : "Choose file"}
        </button>

        {uploading && (
          <span className="text-sm text-muted-foreground">
            Uploading file...
          </span>
        )}
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      {value && renderPreview(value)}
    </div>
  );
}
