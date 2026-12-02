import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api.js";

export function useOfferings() {
  return useQuery({
    queryKey: ["offerings"],
    queryFn: () => api.get("/offerings").then((r) => r.data),
    staleTime: 60_000,
  });
}

export function useOffering(slug) {
  return useQuery({
    queryKey: ["offerings", slug],
    queryFn: () => api.get(`/offerings/${slug}`).then((r) => r.data),
    enabled: Boolean(slug),
  });
}
