import { defineConfig } from "vitest/config";

// Tests deliberately don't load the app's Vite plugins (React fast-refresh,
// Tailwind): they aren't needed to run component tests, and vitest ships with
// its own Vite version that can differ from the one used for the app build.
// The automatic JSX runtime is set explicitly so tests never depend on either.
export default defineConfig({
  esbuild: { jsx: "automatic" },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.js"],
    globals: false,
  },
});
