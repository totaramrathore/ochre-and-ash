import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";

export function useMyOrders() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["orders", user?.id],
    queryFn: () => api.get("/orders").then((r) => r.data),
    enabled: Boolean(user),
  });
}

export function useMyOrder(id) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["orders", user?.id, id],
    queryFn: () => api.get(`/orders/${id}`).then((r) => r.data),
    enabled: Boolean(user && id),
  });
}
