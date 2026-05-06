import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import federation from "@originjs/vite-plugin-federation";

export default defineConfig({
  plugins: [
    vue(),
    federation({
      name: "admin_app",
      // Keep filename at root so Vite outputs /assets/remoteEntry.js (not /assets/assets/*).
      filename: "remoteEntry.js",
      exposes: {
        "./AdminApp": "./src/bootstrap.ts",
      },
      shared: {
        react: { singleton: true, requiredVersion: "^18.0.0" },
        "react-dom": { singleton: true, requiredVersion: "^18.0.0" },
      },
    }),
  ],
  server: {
    port: 3002,
    strictPort: true,
    cors: true,
  },
  preview: {
    port: 3002,
    strictPort: true,
    cors: true,
  },
  build: {
    target: "esnext",
    cssCodeSplit: false,
  },
});
