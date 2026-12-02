import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api.js";
import { useAuth } from "../context/AuthContext.jsx";

const EMPTY = { items: [], subtotal: 0, total: 0, itemCount: 0, hasProblems: false };

export function useCart() {
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ["cart"],
    queryFn: () => api.get("/cart").then((r) => r.data),
    enabled: Boolean(user),
  });
  return { ...query, cart: user ? query.data || EMPTY : EMPTY };
}

function useCartMutation(fn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: (res) => {
      if (res?.data) queryClient.setQueryData(["cart"], res.data);
      else queryClient.invalidateQueries({ queryKey: ["cart"] });
    },
  });
}

export const useAddToCart = () => useCartMutation(({ artworkId, quantity = 1 }) => api.post("/cart/items", { artworkId, quantity }));
export const useUpdateCartItem = () => useCartMutation(({ id, quantity }) => api.patch(`/cart/items/${id}`, { quantity }));
export const useRemoveCartItem = () => useCartMutation((id) => api.delete(`/cart/items/${id}`));
