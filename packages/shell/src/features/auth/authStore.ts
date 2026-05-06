import { create } from "zustand";
import type { User } from "../../types";

// Security: the access token lives only in JS memory — never in localStorage or sessionStorage.
// A malicious script from a third-party dependency can't exfiltrate it via storage APIs.
// The refresh token is stored in an HttpOnly cookie, invisible to JavaScript entirely.

interface AuthState {
  accessToken: string | null;
  user: User | null;
  // Called after a successful login or token refresh
  setTokens: (accessToken: string, user: User) => void;
  // Called after a successful token refresh (user doesn't change, only the token rotates)
  setAccessToken: (accessToken: string) => void;
  // Called on logout or when refresh fails — wipes all in-memory auth state
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  setTokens: (accessToken, user) => set({ accessToken, user }),
  setAccessToken: (accessToken) => set({ accessToken }),
  clearAuth: () => set({ accessToken: null, user: null }),
}));
