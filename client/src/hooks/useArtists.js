import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api.js";

export function useArtists() {
  return useQuery({
    queryKey: ["artists"],
    queryFn: () => api.get("/artists").then((r) => r.data),
    staleTime: 60_000,
  });
}

export function useArtist(slug) {
  return useQuery({
    queryKey: ["artists", slug],
    queryFn: () => api.get(`/artists/${slug}`).then((r) => r.data),
    enabled: Boolean(slug),
  });
}
