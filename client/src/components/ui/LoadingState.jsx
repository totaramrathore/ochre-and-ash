export default function LoadingState({ label = "Loading…", rows = 3 }) {
  return (
    <div role="status" aria-live="polite" className="py-12">
      <span className="sr-only">{label}</span>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="animate-pulse space-y-3">
            <div className="aspect-4/3 rounded-2xl bg-surface" />
            <div className="h-4 w-3/4 rounded bg-surface" />
            <div className="h-4 w-1/2 rounded bg-surface" />
          </div>
        ))}
      </div>
    </div>
  );
}
