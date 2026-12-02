export default function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-border py-16 text-center">
      <h3 className="text-lg font-medium text-heading">{title}</h3>
      {description && <p className="mx-auto mt-2 max-w-md text-sm text-body">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
