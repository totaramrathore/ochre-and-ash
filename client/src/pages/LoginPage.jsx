import { useEffect, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { ApiRequestError } from "../lib/api.js";
import Container from "../components/ui/Container.jsx";

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Staff land in the admin area; customers go back to where they were (or their orders).
  const defaultFor = (u) => (u && (u.role === "ADMIN" || u.role === "EDITOR") ? "/admin" : "/account/orders");
  const redirectTo = location.state?.from || defaultFor(user);

  useEffect(() => {
    document.title = "Sign in — Ochre & Ash";
    if (user) navigate(redirectTo, { replace: true });
  }, [user, navigate, redirectTo]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const signedIn = await login(email, password);
      navigate(location.state?.from || defaultFor(signedIn), { replace: true });
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Unable to log in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface">
      <Container className="max-w-md">
        <div className="rounded-2xl border border-border bg-surface-raised p-10 shadow-sm">
          <p className="font-display text-2xl font-medium text-heading">Ochre &amp; Ash</p>
          <h1 className="mt-2 text-lg font-medium text-heading">Sign in</h1>
          <p className="mt-1 text-sm text-body">Sign in to your account to buy artwork and view your orders. Studio staff sign in here too.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {error && (
              <p role="alert" className="rounded-lg bg-error/10 px-4 py-3 text-sm text-error">
                {error}
              </p>
            )}
            <label className="block">
              <span className="text-sm font-medium text-heading">Email</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full rounded-xl border border-border px-4 py-3 text-sm outline-none focus:border-brass-dark"
                autoComplete="email"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-heading">Password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-2 w-full rounded-xl border border-border px-4 py-3 text-sm outline-none focus:border-brass-dark"
                autoComplete="current-password"
              />
            </label>
            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-full bg-charcoal px-6 py-3 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-sm text-body">
            New here?{" "}
            <Link to="/register" state={location.state} className="font-medium text-brass-dark underline underline-offset-4">
              Create an account
            </Link>
            {" · "}
            <Link to="/gallery" className="text-brass-dark underline underline-offset-4">
              Back to gallery
            </Link>
          </p>
        </div>
      </Container>
    </div>
  );
}
