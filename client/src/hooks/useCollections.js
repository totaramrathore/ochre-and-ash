import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api.js";

export function useCollections() {
  return useQuery({
    queryKey: ["collections"],
    queryFn: () => api.get("/collections").then((r) => r.data),
    staleTime: 60_000,
  });
}

export function useCollection(slug) {
  return useQuery({
    queryKey: ["collections", slug],
    queryFn: () => api.get(`/collections/${slug}`).then((r) => r.data),
    enabled: Boolean(slug),
  });
}
