import { Link, useLocation, useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import OrderStatusBadge from "../components/ui/OrderStatusBadge.jsx";
import NotFoundPage from "./NotFoundPage.jsx";
import { useMyOrder } from "../hooks/useOrders.js";
import { api } from "../lib/api.js";
import { formatPrice, formatDateTime } from "../utils/formatters.js";
import { usePageMeta } from "../hooks/usePageMeta.js";

// Doubles as the order-confirmation page: checkout navigates here with
// { placed: true } to show the "thank you" banner.
export default function OrderDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { data: order, isLoading, isError, error, refetch } = useMyOrder(id);
  usePageMeta({ title: order ? `Order ${order.orderNumber}` : null });

  const cancel = useMutation({
    mutationFn: () => api.post(`/orders/${id}/cancel`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["artworks"] });
      queryClient.invalidateQueries({ queryKey: ["artwork"] });
    },
  });

  if (isLoading) return <Container className="py-24"><LoadingState rows={1} /></Container>;
  if (isError && error?.status === 404) return <NotFoundPage />;
  if (isError) return <Container className="py-24"><ErrorState onRetry={refetch} /></Container>;

  const placed = location.state?.placed;

  return (
    <section className="py-16">
      <Container className="max-w-3xl">
        <Link to="/account/orders" className="text-sm text-brass-dark hover:underline">
          ← All orders
        </Link>

        {placed && (
          <div role="status" className="mt-6 flex gap-3 rounded-2xl border border-success/30 bg-success/10 p-5">
            <CheckCircle2 className="h-6 w-6 shrink-0 text-success" />
            <div>
              <p className="font-medium text-heading">Thank you — your order has been placed.</p>
              <p className="mt-1 text-sm text-body">
                Your order number is <strong>{order.orderNumber}</strong>. We'll be in touch to arrange delivery; you pay in cash on delivery.
              </p>
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-medium">Order {order.orderNumber}</h1>
            <p className="mt-1 text-sm text-muted">Placed {formatDateTime(order.createdAt)}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <ul className="mt-8 divide-y divide-border border-y border-border">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 py-4 text-sm">
              <div>
                <Link to={`/gallery/${i.artworkSlug}`} className="font-medium text-heading hover:text-brass-dark">
                  {i.artworkTitle}
                </Link>
                <p className="text-muted">
                  {i.artistName} · {formatPrice(i.unitPrice)} × {i.quantity}
                </p>
              </div>
              <p className="font-medium text-heading">{formatPrice(i.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-body">Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-body">Delivery</dt>
            <dd>{order.shippingFee ? formatPrice(order.shippingFee) : "Free"}</dd>
          </div>
          <div className="flex justify-between text-base font-medium">
            <dt className="text-heading">Total (cash on delivery)</dt>
            <dd className="text-heading">{formatPrice(order.total)}</dd>
          </div>
        </dl>

        <div className="mt-10 grid gap-6 rounded-2xl bg-surface p-6 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted">Deliver to</p>
            <p className="mt-2 font-medium text-heading">{order.customerName}</p>
            <p className="text-body">{order.shippingAddress}</p>
            <p className="text-body">
              {order.shippingCity}, {order.shippingPostalCode}
            </p>
            <p className="text-body">{order.shippingCountry}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-muted">Contact</p>
            <p className="mt-2 text-body">{order.customerEmail}</p>
            <p className="text-body">{order.customerPhone}</p>
            {order.notes && (
              <>
                <p className="mt-4 text-xs uppercase tracking-wide text-muted">Notes</p>
                <p className="mt-2 text-body">{order.notes}</p>
              </>
            )}
          </div>
        </div>

        {cancel.error && (
          <p role="alert" className="mt-6 rounded-lg bg-error/10 px-4 py-3 text-sm text-error">
            {cancel.error.message}
          </p>
        )}
        <div className="mt-8 flex gap-3">
          {order.status === "PENDING" && (
            <Button variant="outline" onClick={() => cancel.mutate()} disabled={cancel.isPending}>
              {cancel.isPending ? "Cancelling…" : "Cancel order"}
            </Button>
          )}
          <Button to="/gallery" variant="ghost">
            Continue browsing
          </Button>
        </div>
      </Container>
    </section>
  );
}
