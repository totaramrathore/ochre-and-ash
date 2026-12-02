import { useQuery } from "@tanstack/react-query";
import { api, buildQuery } from "../lib/api.js";

export function useArtworks(filters = {}) {
  return useQuery({
    queryKey: ["artworks", filters],
    queryFn: () => api.get(`/artworks${buildQuery(filters)}`).then((r) => r),
    placeholderData: (prev) => prev,
  });
}

export function useArtwork(slug) {
  return useQuery({
    queryKey: ["artworks", slug],
    queryFn: () => api.get(`/artworks/${slug}`).then((r) => r.data),
    enabled: Boolean(slug),
  });
}

export function useArtworkMedia() {
  return useQuery({
    queryKey: ["artworks", "media"],
    queryFn: () => api.get("/artworks/meta/media").then((r) => r.data),
    staleTime: 5 * 60_000,
  });
}
