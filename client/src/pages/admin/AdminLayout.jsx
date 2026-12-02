import { NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { LayoutDashboard, Image, Users, Layers, Brush, Newspaper, Quote, Mail, LogOut, GalleryHorizontal, ShoppingBag } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";

const LINKS = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag, adminOnly: true },
  { to: "/admin/artworks", label: "Artworks", icon: Image },
  { to: "/admin/artists", label: "Artists", icon: Users },
  { to: "/admin/collections", label: "Collections", icon: Layers },
  { to: "/admin/offerings", label: "Commissions", icon: Brush },
  { to: "/admin/hero-media", label: "Hero backgrounds", icon: GalleryHorizontal },
  { to: "/admin/blog", label: "Articles", icon: Newspaper },
  { to: "/admin/testimonials", label: "Testimonials", icon: Quote },
  { to: "/admin/submissions", label: "Enquiries", icon: Mail },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const links = LINKS.filter((l) => !l.adminOnly || user?.role === "ADMIN");

  return (
    <div className="flex min-h-screen flex-col bg-surface lg:flex-row">
      <div className="flex items-center justify-between border-b border-border bg-surface-raised p-4 lg:hidden">
        <select
          value={location.pathname}
          onChange={(e) => navigate(e.target.value)}
          className="rounded-lg border border-border px-3 py-2 text-sm"
        >
          {links.map((link) => (
            <option key={link.to} value={link.to}>
              {link.label}
            </option>
          ))}
        </select>
        <button onClick={logout} className="text-sm text-error">
          Sign out
        </button>
      </div>

      <aside className="hidden w-64 flex-col border-r border-border bg-surface-raised p-6 lg:flex">
        <p className="font-display text-lg font-medium text-heading">Ochre &amp; Ash</p>
        <p className="text-xs text-muted">Studio admin</p>

        <nav className="mt-8 flex-1 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                  isActive ? "bg-charcoal text-white" : "text-heading hover:bg-black/5"
                }`
              }
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-border pt-4">
          <p className="text-sm font-medium text-heading">{user?.name}</p>
          <p className="text-xs text-muted">{user?.role}</p>
          <button
            onClick={logout}
            className="mt-3 flex items-center gap-2 text-sm text-error hover:underline"
          >
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 lg:p-10">
        <Outlet />
      </main>
    </div>
  );
}
