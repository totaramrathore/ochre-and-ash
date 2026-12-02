import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": { target: "http://localhost:5000", changeOrigin: true },
      "/uploads": { target: "http://localhost:5000", changeOrigin: true },
      "/sitemap.xml": { target: "http://localhost:5000", changeOrigin: true },
      "/robots.txt": { target: "http://localhost:5000", changeOrigin: true },
    },
  },
  // Mirrors the documented production topology (README §12: the static
  // host/CDN forwards /api, /uploads, /sitemap.xml to the API) so
  // `vite preview` is a faithful local stand-in for it — real production
  // build output, same single-origin request pattern a browser sees live.
  preview: {
    port: 4173,
    proxy: {
      "/api": { target: "http://localhost:5000", changeOrigin: true },
      "/uploads": { target: "http://localhost:5000", changeOrigin: true },
      "/sitemap.xml": { target: "http://localhost:5000", changeOrigin: true },
      "/robots.txt": { target: "http://localhost:5000", changeOrigin: true },
    },
  },
  build: {
    outDir: "dist",
  },
});
