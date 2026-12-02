import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api.js";

// Active hero background slides for a given page, in display order. Returns
// an empty array (never an error state worth showing) when nothing is
// configured, so callers can fall back to a static background.
//
// This hook backs the actual public rendering (Hero, PageHeader, IntroSection)
// — not the admin management screen, which queries this same endpoint
// separately with auth. It deliberately fetches with `auth: false` so the
// page always shows exactly what an anonymous visitor sees. Without this, a
// staff member merely being logged in elsewhere in the same browser would
// cause their own token to ride along on this "public" request, and the
// server's intentional staff-preview behavior (showing inactive/draft items
// to logged-in staff) would make the Active toggle appear broken — the
// slide would still show because the viewer happened to be staff, not
// because it was actually active.
export function useHeroMedia(page) {
  return useQuery({
    queryKey: ["heroMedia", page],
    queryFn: () => api.get(`/hero-media?page=${page}`, { auth: false }).then((r) => r.data),
    staleTime: 60_000,
    enabled: Boolean(page),
  });
}
