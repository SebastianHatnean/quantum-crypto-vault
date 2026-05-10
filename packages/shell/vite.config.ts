import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import federation from "@originjs/vite-plugin-federation";

const VAULT_APP_URL = process.env.VAULT_APP_URL ?? "http://localhost:3001";
const ADMIN_APP_URL = process.env.ADMIN_APP_URL ?? "http://localhost:3002";
const SECURITY_CENTER_URL = process.env.SECURITY_CENTER_URL ?? "http://localhost:3003";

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
          external: `${VAULT_APP_URL}/assets/remoteEntry.js`,
          format: "var",
          from: "webpack",
          externalType: "url",
        },
        // admin-app uses Vite + vite-plugin-federation — plain URL string works fine
        admin_app: `${ADMIN_APP_URL}/assets/remoteEntry.js`,
        // security-center uses Vite + vite-plugin-federation — plain URL string works fine
        security_center: `${SECURITY_CENTER_URL}/assets/remoteEntry.js`,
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
