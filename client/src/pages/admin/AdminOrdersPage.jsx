import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../../lib/api.js";
import { useDebouncedValue } from "../../hooks/useDebouncedValue.js";
import LoadingState from "../../components/ui/LoadingState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import EmptyState from "../../components/ui/EmptyState.jsx";
import Pagination from "../../components/ui/Pagination.jsx";
import OrderStatusBadge from "../../components/ui/OrderStatusBadge.jsx";
import ConfirmDeleteButton from "../../components/admin/ConfirmDeleteButton.jsx";
import { formatPrice, formatDateTime, ORDER_STATUS_LABELS } from "../../utils/formatters.js";

const NEXT = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

export default function AdminOrdersPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    document.title = "Orders — Ochre & Ash Admin";
  }, []);

  const params = new URLSearchParams({ page: String(page), pageSize: "10" });
  if (status) params.set("status", status);
  if (debouncedSearch) params.set("search", debouncedSearch);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "orders", page, status, debouncedSearch],
    queryFn: () => api.get(`/admin/orders?${params}`),
  });

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "orders"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    queryClient.invalidateQueries({ queryKey: ["admin", "artworks"] });
    queryClient.invalidateQueries({ queryKey: ["artworks"] });
  };

  const statusMutation = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/admin/orders/${id}/status`, { status }),
    onSuccess: refresh,
  });
  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/orders/${id}`),
    onSuccess: refresh,
  });

  const orders = data?.data;
  const meta = data?.meta;
  const mutationError = statusMutation.error?.message || deleteMutation.error?.message;

  return (
    <div>
      <h1 className="text-2xl font-medium text-heading">Orders</h1>
      <p className="mt-1 text-sm text-body">Customer orders placed through checkout (cash on delivery). Cancelling an order returns its artwork to stock.</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <input
          type="search"
          placeholder="Search order no., name or email"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="w-72 rounded-xl border border-border px-4 py-2 text-sm"
          aria-label="Search orders"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-border px-4 py-2 text-sm"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {Object.entries(ORDER_STATUS_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      {mutationError && (
        <p role="alert" className="mt-4 rounded-lg bg-error/10 px-4 py-3 text-sm text-error">
          {mutationError}
        </p>
      )}

      <div className="mt-6">
        {isLoading && <LoadingState rows={3} />}
        {isError && <ErrorState onRetry={refetch} />}
        {orders && orders.length === 0 && <EmptyState title="No orders found" description="Orders appear here once customers check out." />}
        {orders && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((o) => {
              const open = expanded === o.id;
              const nextStatuses = NEXT[o.status];
              return (
                <div key={o.id} className="rounded-2xl border border-border bg-surface-raised p-6" data-testid="admin-order">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-heading">{o.orderNumber}</p>
                      <p className="text-sm text-muted">
                        {o.customerName} · {o.customerEmail}
                      </p>
                      <p className="text-xs text-muted">{formatDateTime(o.createdAt)}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="font-medium text-heading">{formatPrice(o.total)}</p>
                      <OrderStatusBadge status={o.status} />
                      {nextStatuses.length > 0 ? (
                        <select
                          aria-label={`Update status for ${o.orderNumber}`}
                          value=""
                          disabled={statusMutation.isPending}
                          onChange={(e) => e.target.value && statusMutation.mutate({ id: o.id, status: e.target.value })}
                          className="rounded-full border border-border px-3 py-1 text-xs font-medium"
                        >
                          <option value="">Update status…</option>
                          {nextStatuses.map((s) => (
                            <option key={s} value={s}>
                              Mark as {ORDER_STATUS_LABELS[s].toLowerCase()}
                            </option>
                          ))}
                        </select>
                      ) : null}
                      {["CANCELLED", "DELIVERED"].includes(o.status) && (
                        <ConfirmDeleteButton label="order" onConfirm={() => deleteMutation.mutate(o.id)} />
                      )}
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-body">
                    {o.items.map((i) => `${i.artworkTitle}${i.quantity > 1 ? ` × ${i.quantity}` : ""}`).join(", ")}
                  </p>

                  <button type="button" onClick={() => setExpanded(open ? null : o.id)} aria-expanded={open} className="mt-3 text-sm font-medium text-brass-dark underline underline-offset-4">
                    {open ? "Hide details" : "View details"}
                  </button>

                  {open && (
                    <div className="mt-4 grid gap-6 border-t border-border pt-4 text-sm md:grid-cols-2">
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted">Items</p>
                        <ul className="mt-2 space-y-2">
                          {o.items.map((i) => (
                            <li key={i.id} className="flex justify-between gap-4">
                              <span className="text-body">
                                {i.artworkTitle} <span className="text-muted">({i.artistName}) · {formatPrice(i.unitPrice)} × {i.quantity}</span>
                              </span>
                              <span className="text-heading">{formatPrice(i.lineTotal)}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-3 flex justify-between border-t border-border pt-2 font-medium text-heading">
                          <span>Total · {o.paymentMethod === "COD" ? "Cash on delivery" : o.paymentMethod}</span>
                          <span>{formatPrice(o.total)}</span>
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-wide text-muted">Deliver to</p>
                        <p className="mt-2 text-body">{o.customerName}</p>
                        <p className="text-body">{o.shippingAddress}</p>
                        <p className="text-body">
                          {o.shippingCity}, {o.shippingPostalCode}, {o.shippingCountry}
                        </p>
                        <p className="mt-2 text-body">{o.customerPhone}</p>
                        {o.notes && <p className="mt-2 text-body">Notes: {o.notes}</p>}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {meta && <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />}
          </div>
        )}
      </div>
    </div>
  );
}
