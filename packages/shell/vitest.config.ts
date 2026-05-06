import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Separate from vite.config.ts — excludes the federation plugin, which
// requires built remote entries that don't exist in a test environment.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/__tests__/setup.ts"],
    // globals: true makes `expect` available globally so @testing-library/jest-dom
    // can call expect.extend() inside its setup module
    globals: true,
  },
});
