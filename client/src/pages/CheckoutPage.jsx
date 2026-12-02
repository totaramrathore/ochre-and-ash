import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import PageHeader from "../components/ui/PageHeader.jsx";
import Container from "../components/ui/Container.jsx";
import Button from "../components/ui/Button.jsx";
import LoadingState from "../components/ui/LoadingState.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../hooks/useCart.js";
import { api, ApiRequestError } from "../lib/api.js";
import { formatPrice } from "../utils/formatters.js";
import { usePageMeta } from "../hooks/usePageMeta.js";

const inputClass = "mt-2 w-full rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none focus:border-brass-dark";

function Field({ label, error, children, className = "" }) {
  return (
    <label className={`block ${className}`}>
      <span className="text-sm font-medium text-heading">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-error">{error}</span>}
    </label>
  );
}

export default function CheckoutPage() {
  usePageMeta({ title: "Checkout", description: "Enter your delivery details to place your order." });
  const { user } = useAuth();
  const { cart, isLoading } = useCart();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    customerName: user?.name || "",
    customerEmail: user?.email || "",
    customerPhone: "",
    shippingAddress: "",
    shippingCity: "",
    shippingPostalCode: "",
    shippingCountry: "",
    notes: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");

  const placeOrder = useMutation({
    mutationFn: (payload) => api.post("/orders", payload).then((r) => r.data),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["artworks"] });
      queryClient.invalidateQueries({ queryKey: ["artwork"] });
      navigate(`/account/orders/${order.id}`, { replace: true, state: { placed: true } });
    },
    onError: (err) => {
      if (err instanceof ApiRequestError && err.code === "VALIDATION_ERROR" && err.details?.length) {
        const map = {};
        for (const d of err.details) map[d.path] = d.message;
        setFieldErrors(map);
        setFormError("Please correct the highlighted fields.");
      } else {
        setFormError(err.message);
        // Stock may have changed under us: refresh the cart so problems show.
        queryClient.invalidateQueries({ queryKey: ["cart"] });
      }
    },
  });

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function handleSubmit(e) {
    e.preventDefault();
    setFieldErrors({});
    setFormError("");
    placeOrder.mutate({ ...form, notes: form.notes || null, paymentMethod: "COD" });
  }

  if (isLoading) return <Container className="py-24"><LoadingState rows={1} /></Container>;
  if (!placeOrder.isSuccess && cart.items.length === 0) return <Navigate to="/cart" replace />;

  return (
    <>
      <PageHeader eyebrow="Checkout" title="Delivery details" description="Review your order and tell us where to send it. You pay in cash when the artwork is delivered." />
      <section className="py-16">
        <Container>
          <form onSubmit={handleSubmit} noValidate className="grid gap-12 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              {formError && (
                <p role="alert" className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">
                  {formError}{" "}
                  {cart.hasProblems && (
                    <Link to="/cart" className="font-medium underline">
                      Review cart
                    </Link>
                  )}
                </p>
              )}
              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Full name" error={fieldErrors.customerName}>
                  <input required value={form.customerName} onChange={set("customerName")} className={inputClass} autoComplete="name" />
                </Field>
                <Field label="Email" error={fieldErrors.customerEmail}>
                  <input required type="email" value={form.customerEmail} onChange={set("customerEmail")} className={inputClass} autoComplete="email" />
                </Field>
                <Field label="Phone" error={fieldErrors.customerPhone} className="sm:col-span-2">
                  <input required type="tel" value={form.customerPhone} onChange={set("customerPhone")} className={inputClass} autoComplete="tel" />
                </Field>
                <Field label="Street address" error={fieldErrors.shippingAddress} className="sm:col-span-2">
                  <input required value={form.shippingAddress} onChange={set("shippingAddress")} className={inputClass} autoComplete="street-address" />
                </Field>
                <Field label="City" error={fieldErrors.shippingCity}>
                  <input required value={form.shippingCity} onChange={set("shippingCity")} className={inputClass} autoComplete="address-level2" />
                </Field>
                <Field label="Postal code" error={fieldErrors.shippingPostalCode}>
                  <input required value={form.shippingPostalCode} onChange={set("shippingPostalCode")} className={inputClass} autoComplete="postal-code" />
                </Field>
                <Field label="Country" error={fieldErrors.shippingCountry} className="sm:col-span-2">
                  <input required value={form.shippingCountry} onChange={set("shippingCountry")} className={inputClass} autoComplete="country-name" />
                </Field>
                <Field label="Order notes (optional)" error={fieldErrors.notes} className="sm:col-span-2">
                  <textarea rows={3} value={form.notes} onChange={set("notes")} className={inputClass} />
                </Field>
              </div>
              <div className="rounded-xl border border-border bg-surface px-4 py-3 text-sm text-body">
                <p className="font-medium text-heading">Payment: cash on delivery</p>
                <p className="mt-1">No payment is taken online. The gallery will contact you to confirm delivery and collect payment on arrival.</p>
              </div>
            </div>

            <aside className="h-fit rounded-2xl border border-border bg-surface p-6">
              <h2 className="text-lg font-medium text-heading">Order summary</h2>
              <ul className="mt-6 space-y-3 text-sm">
                {cart.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-4">
                    <span className="text-body">
                      {item.title}
                      {item.quantity > 1 ? ` × ${item.quantity}` : ""}
                    </span>
                    <span className="text-heading">{item.problem ? "Unavailable" : formatPrice(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex justify-between border-t border-border pt-3 text-base font-medium">
                <span className="text-heading">Total</span>
                <span className="text-heading" data-testid="checkout-total">{formatPrice(cart.total)}</span>
              </div>
              <p className="mt-1 text-xs text-muted">Final prices are confirmed by the server when you place the order.</p>
              <Button type="submit" disabled={placeOrder.isPending || cart.hasProblems} className="mt-6 w-full">
                {placeOrder.isPending ? "Placing order…" : "Place order"}
              </Button>
              <Link to="/cart" className="mt-4 block text-center text-sm text-brass-dark underline underline-offset-4">
                Back to cart
              </Link>
            </aside>
          </form>
        </Container>
      </section>
    </>
  );
}
