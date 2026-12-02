export function Field({ label, error, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-heading">{label}</span>
      <div className="mt-2">{children}</div>
      {error && <p className="mt-1 text-xs text-error">{error}</p>}
    </label>
  );
}
