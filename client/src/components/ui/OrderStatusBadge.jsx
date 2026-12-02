import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from "../../utils/formatters.js";

export default function OrderStatusBadge({ status }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-medium ${ORDER_STATUS_STYLES[status] || "bg-muted/10 text-muted"}`}>
      {ORDER_STATUS_LABELS[status] || status}
    </span>
  );
}
