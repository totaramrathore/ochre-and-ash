import UploadFieldBase from "./UploadFieldBase.jsx";
import BlobUploadFieldBase from "./BlobUploadFieldBase.jsx";

const UploadField = import.meta.env.PROD ? BlobUploadFieldBase : UploadFieldBase;

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Lets an admin either paste an existing image URL or upload a file from
// their computer. Uploading calls the real POST /api/uploads endpoint
// (MIME/size-validated, server-generated filename) and fills the URL field
// with the path the server returns — there is no separate "upload" concept
// stored anywhere; the field's value is always just a URL either way.
export default function ImageUploadField({ value, onChange, placeholder }) {
  return (
    <UploadField
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      endpoint="/uploads"
      blobEndpoint="/api/uploads/blob/image"
      accept="image/jpeg,image/png,image/webp"
      allowedTypes={ALLOWED_TYPES}
      maxBytes={MAX_BYTES}
      typeErrorMessage="Only JPEG, PNG, or WebP images are allowed."
      sizeErrorMessage="Image must be 5MB or smaller."
      renderPreview={(url) => (
        <div className="mt-3 aspect-video w-40 overflow-hidden rounded-lg border border-border bg-surface">
          <img src={url} alt="Preview" className="h-full w-full object-cover" />
        </div>
      )}
    />
  );
}
