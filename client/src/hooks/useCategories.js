import { useQuery } from "@tanstack/react-query";
import { api, buildQuery } from "../lib/api.js";

export function useCategories(type) {
  return useQuery({
    queryKey: ["categories", type],
    queryFn: () => api.get(`/categories${buildQuery({ type })}`).then((r) => r.data),
  });
}
