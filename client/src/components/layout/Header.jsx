import { useState, useEffect } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { Menu, X, ShoppingBag, User } from "lucide-react";
import Container from "../ui/Container.jsx";
import Button from "../ui/Button.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useCart } from "../../hooks/useCart.js";

const NAV_LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/gallery", label: "Gallery" },
  { to: "/artists", label: "Artists" },
  { to: "/collections", label: "Collections" },
  { to: "/commissions", label: "Commissions" },
  { to: "/blog", label: "Journal" },
  { to: "/contact", label: "Contact" },
];

function CartLink({ count }) {
  return (
    <NavLink to="/cart" aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`} className="relative p-2 text-heading hover:text-brass-dark">
      <ShoppingBag className="h-5 w-5" />
      {count > 0 && (
        <span data-testid="cart-count" className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brass px-1 text-[11px] font-semibold text-charcoal">
          {count}
        </span>
      )}
    </NavLink>
  );
}

export default function Header() {
  const { user, isStaff, logout } = useAuth();
  const { cart } = useCart();
  // The menu counts as open only on the page it was opened from, so
  // navigating anywhere closes it without an effect.
  const location = useLocation();
  const [openedOn, setOpenedOn] = useState(null);
  const open = openedOn === location.pathname;

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-canvas/90 backdrop-blur">
      <Container className="flex h-20 items-center justify-between">
        <NavLink to="/" className="font-display text-xl font-medium text-heading">
          Ochre &amp; Ash
        </NavLink>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${isActive ? "text-brass-dark" : "text-heading hover:text-brass-dark"}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <CartLink count={cart.itemCount} />
          {user ? (
            <>
              <NavLink to={isStaff ? "/admin" : "/account/orders"} className="inline-flex items-center gap-1.5 text-sm font-medium text-heading hover:text-brass-dark">
                <User className="h-4 w-4" />
                {isStaff ? "Admin" : "My orders"}
              </NavLink>
              <button type="button" onClick={logout} className="text-sm text-muted hover:text-error">
                Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="text-sm font-medium text-heading hover:text-brass-dark">
                Sign in
              </NavLink>
              <NavLink to="/register" className="text-sm font-medium text-heading hover:text-brass-dark">
                Register
              </NavLink>
            </>
          )}
          <Button to="/contact" variant="primary">
            Enquire now
          </Button>
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <CartLink count={cart.itemCount} />

        <button
          type="button"
          className="p-2"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpenedOn(open ? null : location.pathname)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
        </div>
      </Container>

      {open && (
        <div className="lg:hidden">
          <nav className="space-y-1 border-t border-border bg-canvas px-6 py-6" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  `block rounded-lg px-3 py-3 text-base font-medium ${isActive ? "bg-surface text-brass-dark" : "text-heading"}`
                }
              >
                {link.label}
              </NavLink>
            ))}
            {user ? (
              <>
                <NavLink to={isStaff ? "/admin" : "/account/orders"} className="block rounded-lg px-3 py-3 text-base font-medium text-heading">
                  {isStaff ? "Admin" : "My orders"}
                </NavLink>
                <button type="button" onClick={logout} className="block w-full rounded-lg px-3 py-3 text-left text-base font-medium text-error">
                  Sign out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="block rounded-lg px-3 py-3 text-base font-medium text-heading">
                  Sign in
                </NavLink>
                <NavLink to="/register" className="block rounded-lg px-3 py-3 text-base font-medium text-heading">
                  Register
                </NavLink>
              </>
            )}
            <div className="pt-3">
              <Button to="/contact" variant="primary" className="w-full">
                Enquire now
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
