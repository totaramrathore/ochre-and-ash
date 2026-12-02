import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api.js";

export function useTestimonials() {
  return useQuery({
    queryKey: ["testimonials"],
    queryFn: () => api.get("/testimonials").then((r) => r.data),
    staleTime: 60_000,
  });
}
