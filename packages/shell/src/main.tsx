import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import { useAuthStore } from "./features/auth/authStore";
import "./index.css";

// Remotes (vault-app, admin-app) may silently refresh the access token on a 401.
// When they do, they dispatch this event so the shell's Zustand store stays in sync
// and subsequent requests from the shell itself use the rotated token.
window.addEventListener("quantum-crypto-vault:token-refreshed", (e) => {
  const { accessToken } = (e as CustomEvent<{ accessToken: string }>).detail;
  useAuthStore.getState().setAccessToken(accessToken);
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 5 * 60 * 1_000, // 5 minutes
    },
  },
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
