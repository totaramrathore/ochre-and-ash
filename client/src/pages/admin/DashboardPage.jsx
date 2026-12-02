import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Image, Users, Layers, Brush, Newspaper, Quote, Mail, MailWarning, ShoppingBag, Clock, Banknote } from "lucide-react";
import { api } from "../../lib/api.js";
import LoadingState from "../../components/ui/LoadingState.jsx";
import ErrorState from "../../components/ui/ErrorState.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { formatPrice } from "../../utils/formatters.js";

const CARDS = [
  { key: "orders", label: "Orders", icon: ShoppingBag, adminOnly: true },
  { key: "pendingOrders", label: "Pending orders", icon: Clock, highlight: true, adminOnly: true },
  { key: "revenue", label: "Order value (excl. cancelled)", icon: Banknote, adminOnly: true, money: true },
  { key: "artworks", label: "Artworks", icon: Image },
  { key: "artists", label: "Artists", icon: Users },
  { key: "collections", label: "Collections", icon: Layers },
  { key: "offerings", label: "Commissions & services", icon: Brush },
  { key: "blogPosts", label: "Articles", icon: Newspaper },
  { key: "testimonials", label: "Testimonials", icon: Quote },
  { key: "totalSubmissions", label: "Total enquiries", icon: Mail },
  { key: "newSubmissions", label: "New enquiries", icon: MailWarning, highlight: true },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["admin", "stats"],
    queryFn: () => api.get("/admin/stats").then((r) => r.data),
  });

  useEffect(() => {
    document.title = "Dashboard — Ochre & Ash Admin";
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-medium text-heading">Dashboard</h1>
      <p className="mt-1 text-sm text-body">An overview of the gallery's published content and enquiries.</p>

      <div className="mt-8">
        {isLoading && <LoadingState rows={6} />}
        {isError && <ErrorState onRetry={refetch} />}
        {data && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CARDS.filter((c) => !c.adminOnly || user?.role === "ADMIN").map((card) => (
              <div
                key={card.key}
                className={`rounded-2xl border p-6 ${
                  card.highlight && data[card.key] > 0
                    ? "border-brass bg-brass/10"
                    : "border-border bg-surface-raised"
                }`}
              >
                <card.icon className="h-5 w-5 text-brass-dark" />
                <p className="mt-4 text-3xl font-medium text-heading">{card.money ? formatPrice(data[card.key]) : data[card.key]}</p>
                <p className="mt-1 text-sm text-body">{card.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
