import { Link } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import PageHeader from "../components/ui/PageHeader.jsx";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import ErrorState from "../components/ui/ErrorState.jsx";
import ResponsiveImage from "../components/ui/ResponsiveImage.jsx";
import { useCart, useUpdateCartItem, useRemoveCartItem } from "../hooks/useCart.js";
import { formatPrice } from "../utils/formatters.js";
import { usePageMeta } from "../hooks/usePageMeta.js";

export default function CartPage() {
  usePageMeta({ title: "Your cart", description: "Review the artwork in your cart before checkout." });
  const { cart, isLoading, isError, refetch } = useCart();
  const update = useUpdateCartItem();
  const remove = useRemoveCartItem();
  const busy = update.isPending || remove.isPending;
  const mutationError = update.error?.message || remove.error?.message;

  return (
    <>
      <PageHeader eyebrow="Cart" title="Your cart" description="Review your selection. Payment is cash on delivery — nothing is charged online." />
      <section className="py-16">
        <Container>
          {isLoading && <LoadingState rows={2} />}
          {isError && <ErrorState onRetry={refetch} />}
          {!isLoading && !isError && cart.items.length === 0 && (
            <EmptyState
              title="Your cart is empty"
              description="Browse the gallery and add a piece you love."
              action={<Button to="/gallery">Browse the gallery</Button>}
            />
          )}

          {cart.items.length > 0 && (
            <div className="grid gap-12 lg:grid-cols-3">
              <div className="lg:col-span-2">
                {mutationError && (
                  <p role="alert" className="mb-4 rounded-lg bg-error/10 px-4 py-3 text-sm text-error">
                    {mutationError}
                  </p>
                )}
                <ul className="divide-y divide-border border-y border-border">
                  {cart.items.map((item) => (
                    <li key={item.id} className="flex gap-5 py-6" data-testid="cart-item">
                      <Link to={`/gallery/${item.slug}`} className="block h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-surface">
                        <ResponsiveImage src={item.coverImage} alt={item.title} sizes="96px" className="h-full w-full object-cover" />
                      </Link>
                      <div className="flex flex-1 flex-col">
                        <div className="flex justify-between gap-4">
                          <div>
                            {item.artistName && <p className="text-xs font-medium uppercase tracking-wide text-brass-dark">{item.artistName}</p>}
                            <Link to={`/gallery/${item.slug}`} className="text-lg font-medium text-heading hover:text-brass-dark">
                              {item.title}
                            </Link>
                            <p className="mt-1 text-sm text-muted">{formatPrice(item.price)} each</p>
                          </div>
                          <p className="font-medium text-heading">{item.problem ? "—" : formatPrice(item.lineTotal)}</p>
                        </div>

                        {item.problem && (
                          <p role="alert" className="mt-2 rounded-lg bg-error/10 px-3 py-2 text-sm text-error">
                            {item.problem} Remove it to continue.
                          </p>
                        )}

                        <div className="mt-auto flex items-center justify-between pt-4">
                          {item.problem ? (
                            <span />
                          ) : item.stock > 1 ? (
                            <div className="inline-flex items-center rounded-full border border-border" role="group" aria-label={`Quantity for ${item.title}`}>
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                disabled={busy || item.quantity <= 1}
                                onClick={() => update.mutate({ id: item.id, quantity: item.quantity - 1 })}
                                className="p-2 disabled:opacity-40"
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="w-8 text-center text-sm" aria-live="polite">{item.quantity}</span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                disabled={busy || item.quantity >= item.stock}
                                onClick={() => update.mutate({ id: item.id, quantity: item.quantity + 1 })}
                                className="p-2 disabled:opacity-40"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                          ) : (
                            <span className="text-sm text-muted">Original work · quantity 1</span>
                          )}
                          <button
                            type="button"
                            onClick={() => remove.mutate(item.id)}
                            disabled={busy}
                            className="inline-flex items-center gap-1 text-sm text-muted hover:text-error"
                          >
                            <Trash2 className="h-4 w-4" /> Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <aside className="h-fit rounded-2xl border border-border bg-surface p-6">
                <h2 className="text-lg font-medium text-heading">Order summary</h2>
                <dl className="mt-6 space-y-3 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-body">Items ({cart.itemCount})</dt>
                    <dd className="text-heading">{formatPrice(cart.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-body">Insured delivery</dt>
                    <dd className="text-heading">Free</dd>
                  </div>
                  <div className="flex justify-between border-t border-border pt-3 text-base font-medium">
                    <dt className="text-heading">Total</dt>
                    <dd className="text-heading" data-testid="cart-total">{formatPrice(cart.total)}</dd>
                  </div>
                </dl>
                <Button to={cart.hasProblems ? undefined : "/checkout"} disabled={cart.hasProblems} className="mt-6 w-full" aria-disabled={cart.hasProblems}>
                  Proceed to checkout
                </Button>
                {cart.hasProblems && <p className="mt-3 text-xs text-error">Remove unavailable items to check out.</p>}
                <Link to="/gallery" className="mt-4 block text-center text-sm text-brass-dark underline underline-offset-4">
                  Continue browsing
                </Link>
              </aside>
            </div>
          )}
        </Container>
      </section>
    </>
  );
}
