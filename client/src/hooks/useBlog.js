import { useQuery } from "@tanstack/react-query";
import { api, buildQuery } from "../lib/api.js";

export function useBlogPosts(filters = {}) {
  return useQuery({
    queryKey: ["blog", filters],
    queryFn: () => api.get(`/blog${buildQuery(filters)}`).then((r) => r),
    placeholderData: (prev) => prev,
  });
}

export function useBlogPost(slug) {
  return useQuery({
    queryKey: ["blog", slug],
    queryFn: () => api.get(`/blog/${slug}`).then((r) => r.data),
    enabled: Boolean(slug),
  });
}
