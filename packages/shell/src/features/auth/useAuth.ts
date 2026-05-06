import { useCallback } from "react";
import { useAuthStore } from "./authStore";
import { apiClient } from "../../lib/apiClient";
import type { LoginCredentials, LoginResponse } from "../../types";

// Facade over authStore + apiClient.
// Components only need this hook — they don't touch the store or client directly.
export function useAuth() {
  const { user, clearAuth, setTokens } = useAuthStore();

  const isAuthenticated = user !== null;

  // useCallback ensures stable references across renders.
  // setTokens and clearAuth are Zustand actions — guaranteed stable by Zustand.
  const login = useCallback(
    async (credentials: LoginCredentials): Promise<void> => {
      const { data } = await apiClient.post<LoginResponse>(
        "/api/auth/login",
        credentials,
      );
      // Store in memory — never touches localStorage
      setTokens(data.accessToken, data.user);
    },
    [setTokens],
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      // Tell the backend to revoke the refresh token stored in the HttpOnly cookie
      await apiClient.post("/api/auth/logout");
    } finally {
      // Always clear local state, even if the server call fails
      clearAuth();
    }
  }, [clearAuth]);

  return { user, isAuthenticated, login, logout };
}
