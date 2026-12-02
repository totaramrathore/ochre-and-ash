export default function StatusBadge({ published }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-medium ${
        published ? "bg-success/10 text-success" : "bg-muted/10 text-muted"
      }`}
    >
      {published ? "Published" : "Draft"}
    </span>
  );
}
