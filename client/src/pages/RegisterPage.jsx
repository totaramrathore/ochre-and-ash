import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ApiRequestError } from "../lib/api.js";
import Container from "../components/ui/Container.jsx";

const inputClass = "mt-2 w-full rounded-xl border border-border px-4 py-3 text-sm outline-none focus:border-brass-dark";

export default function RegisterPage() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from || "/account/orders";

  useEffect(() => {
    document.title = "Create account — Ochre & Ash";
    if (user) navigate(redirectTo, { replace: true });
  }, [user, navigate, redirectTo]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    if (form.password !== form.confirm) {
      setFieldErrors({ confirm: "Passwords do not match." });
      return;
    }
    setSubmitting(true);
    try {
      await register({ name: form.name, email: form.email, password: form.password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      if (err instanceof ApiRequestError && err.details?.length) {
        const map = {};
        for (const d of err.details) map[d.path] = d.message;
        setFieldErrors(map);
      } else {
        setError(err instanceof ApiRequestError ? err.message : "Unable to create your account. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface py-10">
      <Container className="max-w-md">
        <div className="rounded-2xl border border-border bg-surface-raised p-10 shadow-sm">
          <p className="font-display text-2xl font-medium text-heading">Ochre &amp; Ash</p>
          <h1 className="mt-2 text-lg font-medium text-heading">Create your account</h1>
          <p className="mt-1 text-sm text-body">Register to add artwork to your cart, place orders and track them.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            {error && (
              <p role="alert" className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">
                {error}
              </p>
            )}
            <label className="block">
              <span className="text-sm font-medium text-heading">Full name</span>
              <input type="text" required value={form.name} onChange={set("name")} className={inputClass} autoComplete="name" />
              {fieldErrors.name && <span className="mt-1 block text-xs text-error">{fieldErrors.name}</span>}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-heading">Email</span>
              <input type="email" required value={form.email} onChange={set("email")} className={inputClass} autoComplete="email" />
              {fieldErrors.email && <span className="mt-1 block text-xs text-error">{fieldErrors.email}</span>}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-heading">Password</span>
              <input type="password" required minLength={8} value={form.password} onChange={set("password")} className={inputClass} autoComplete="new-password" />
              <span className="mt-1 block text-xs text-muted">At least 8 characters, with a letter and a number.</span>
              {fieldErrors.password && <span className="mt-1 block text-xs text-error">{fieldErrors.password}</span>}
            </label>
            <label className="block">
              <span className="text-sm font-medium text-heading">Confirm password</span>
              <input type="password" required value={form.confirm} onChange={set("confirm")} className={inputClass} autoComplete="new-password" />
              {fieldErrors.confirm && <span className="mt-1 block text-xs text-error">{fieldErrors.confirm}</span>}
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-charcoal px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-sm text-body">
            Already registered?{" "}
            <Link to="/login" state={location.state} className="font-medium text-brass-dark underline underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>
      </Container>
    </div>
  );
}
