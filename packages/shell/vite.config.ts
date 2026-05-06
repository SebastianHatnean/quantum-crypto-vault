import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";

// Shell is the Module Federation HOST — it loads vault-app and admin-app as remotes.
// Remotes must be built and served before the shell can load them in production.
// During development of the shell alone, ErrorBoundary handles missing remotes gracefully.
export default defineConfig({
  plugins: [
    react(),
    federation({
      name: "shell",
      remotes: {
        // vault-app uses webpack ModuleFederationPlugin — the remoteEntry exposes
        // the container as a global variable (window.vault_app), not as an ES module
        // export. `format: "var"` tells vite-plugin-federation to use script-tag
        // loading and access window.vault_app.init / .get instead of trying to
        // dynamic-import the remoteEntry as an ES module.
        vault_app: {
          external: "http://localhost:3001/assets/remoteEntry.js",
          format: "var",
          from: "webpack",
          externalType: "url",
        },
        // admin-app uses Vite + vite-plugin-federation — plain URL string works fine
        admin_app: "http://localhost:3002/assets/remoteEntry.js",
        // security-center uses Vite + vite-plugin-federation — plain URL string works fine
        security_center: "http://localhost:3003/assets/remoteEntry.js",
      },
      shared: {
        // Singleton ensures React is loaded only once across shell + remotes
        react: { singleton: true, requiredVersion: "^18.0.0" },
        "react-dom": { singleton: true, requiredVersion: "^18.0.0" },
      },
    }),
  ],
  server: {
    port: 3000,
    strictPort: true,
  },
  preview: {
    port: 3000,
    strictPort: true,
  },
  build: {
    // esnext is required for Module Federation dynamic imports to work correctly
    target: "esnext",
    cssCodeSplit: false,
  },
});
