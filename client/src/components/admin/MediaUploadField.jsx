import UploadFieldBase from "./UploadFieldBase.jsx";
import BlobUploadFieldBase from "./BlobUploadFieldBase.jsx";

const UploadField = import.meta.env.PROD ? BlobUploadFieldBase : UploadFieldBase;

const MAX_BYTES = 40 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "video/mp4", "video/webm"];

// Like ImageUploadField, but also accepts short MP4/WebM video clips with a
// larger size cap — used only for hero background slides, via the separate
// /api/uploads/media endpoint (see server/src/controllers/uploadController.js
// for why this isn't the default for every image field).
export default function MediaUploadField({ value, onChange, mediaType }) {
  return (
    <UploadField
      value={value}
      onChange={onChange}
      placeholder="https://… (image or video URL)"
      endpoint="/uploads/media"
      blobEndpoint="/api/uploads/blob/media"
      accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
      allowedTypes={ALLOWED_TYPES}
      maxBytes={MAX_BYTES}
      typeErrorMessage="Only JPEG, PNG, WebP images or MP4/WebM video are allowed."
      sizeErrorMessage="File must be 40MB or smaller."
      renderPreview={(url) => (
        <div className="mt-3 aspect-video w-56 overflow-hidden rounded-lg border border-border bg-surface">
          {mediaType === "VIDEO" ? (
            <video src={url} className="h-full w-full object-cover" muted loop autoPlay playsInline />
          ) : (
            <img src={url} alt="Preview" className="h-full w-full object-cover" />
          )}
        </div>
      )}
    />
  );
}
