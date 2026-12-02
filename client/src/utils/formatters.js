export function formatDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export function truncate(text, max = 140) {
  if (!text || text.length <= max) return text;
  return `${text.slice(0, max).trim()}…`;
}

export function formatPrice(amount) {
  if (amount === null || amount === undefined) return "Price on enquiry";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(amount);
}

export function formatAvailability(availability) {
  switch (availability) {
    case "SOLD":
      return "Sold";
    case "NOT_FOR_SALE":
      return "Not for sale";
    default:
      return "Available";
  }
}

export const ORDER_STATUS_LABELS = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export const ORDER_STATUS_STYLES = {
  PENDING: "bg-brass/15 text-brass-dark",
  CONFIRMED: "bg-blue-500/10 text-blue-700",
  SHIPPED: "bg-indigo-500/10 text-indigo-700",
  DELIVERED: "bg-success/10 text-success",
  CANCELLED: "bg-error/10 text-error",
};

export function formatDateTime(isoString) {
  if (!isoString) return "";
  // SQLite CURRENT_TIMESTAMP is UTC without a zone marker.
  const normalized = /Z|[+-]\d\d:\d\d$/.test(isoString) ? isoString : `${isoString.replace(" ", "T")}Z`;
  return new Date(normalized).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}
