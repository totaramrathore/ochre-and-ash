import { useState } from "react";
import { Trash2 } from "lucide-react";

export default function ConfirmDeleteButton({ onConfirm, label = "record" }) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <span className="inline-flex items-center gap-2 text-xs">
        Delete this {label}?
        <button onClick={onConfirm} className="font-medium text-error hover:underline">
          Yes
        </button>
        <button onClick={() => setConfirming(false)} className="text-muted hover:underline">
          Cancel
        </button>
      </span>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      aria-label={`Delete ${label}`}
      className="text-muted hover:text-error"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
