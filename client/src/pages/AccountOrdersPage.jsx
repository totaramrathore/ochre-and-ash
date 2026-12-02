import { Link } from "react-router-dom";
import PageHeader from "../components/ui/PageHeader.jsx";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import OrderStatusBadge from "../components/ui/OrderStatusBadge.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useMyOrders } from "../hooks/useOrders.js";
import { formatPrice, formatDateTime } from "../utils/formatters.js";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function AccountOrdersPage() {
  usePageMeta({ title: "Your orders", description: "Your order history." });
  const { user, logout } = useAuth();
  const { data: orders, isLoading, isError, refetch } = useMyOrders();

  return (
    <>
      <PageHeader eyebrow="Account" title="Your orders" description={`Signed in as ${user?.name} (${user?.email}).`} />
      <section className="py-16">
        <Container>
          <div className="mb-8 flex justify-end">
            <button type="button" onClick={logout} className="text-sm text-muted underline underline-offset-4 hover:text-error">
              Sign out
            </button>
          </div>
          {isLoading && <LoadingState rows={2} />}
          {isError && <ErrorState onRetry={refetch} />}
          {orders && orders.length === 0 && (
            <EmptyState
              title="No orders yet"
              description="When you place an order it will appear here."
              action={<Button to="/gallery">Browse the gallery</Button>}
            />
          )}
          {orders && orders.length > 0 && (
            <ul className="space-y-4">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link
                    to={`/account/orders/${o.id}`}
                    className="block rounded-2xl border border-border bg-surface-raised p-6 transition-colors hover:border-brass"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-heading">{o.orderNumber}</p>
                        <p className="text-sm text-muted">{formatDateTime(o.createdAt)}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <OrderStatusBadge status={o.status} />
                        <p className="font-medium text-heading">{formatPrice(o.total)}</p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-body">
                      {o.items.map((i) => `${i.artworkTitle}${i.quantity > 1 ? ` × ${i.quantity}` : ""}`).join(", ")}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Container>
      </section>
    </>
  );
}
