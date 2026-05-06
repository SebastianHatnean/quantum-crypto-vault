import axios, { type InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "../features/auth/authStore";
import type { RefreshResponse } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

// Tracks whether a token refresh is currently in progress.
// Used to queue concurrent 401 requests instead of firing multiple refresh calls.
let isRefreshing = false;

// Requests that arrived during a refresh wait here, then are retried with the new token.
let pendingQueue: Array<{
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}> = [];

function flushQueue(error: unknown, token: string | null = null): void {
  pendingQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(token!);
  });
  pendingQueue = [];
}

// Axios config type extended with a retry flag to prevent interceptor infinite loops.
interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  // withCredentials sends the HttpOnly refresh-token cookie on every request automatically
  withCredentials: true,
});

// ─── Request interceptor ─────────────────────────────────────────────────────
// Attaches the in-memory access token to every outgoing request.
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Response interceptor ────────────────────────────────────────────────────
// Handles 401 responses by refreshing the access token once, then retrying.
// All requests that 401 during a refresh are queued and retried after.
apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error);

    const originalRequest = error.config as RetryableConfig | undefined;

    // If it's not a 401, or we already retried, propagate the error
    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(error);
    }

    // A refresh is already running — queue this request until it finishes
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      }).then((newToken) => {
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      });
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      // Use a plain axios call (not the intercepted apiClient) to avoid an infinite loop
      const { data } = await axios.post<RefreshResponse>(
        `${API_BASE_URL}/api/auth/refresh`,
        {},
        { withCredentials: true },
      );

      useAuthStore.getState().setAccessToken(data.accessToken);
      flushQueue(null, data.accessToken);

      originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      flushQueue(refreshError);
      // Wipe auth state — ProtectedRoute will redirect to /login automatically
      useAuthStore.getState().clearAuth();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  },
);

// Resets module-level refresh state between integration test runs.
// Never called in production code — the leading underscore signals test-only intent.
export function _resetRefreshState(): void {
  isRefreshing = false;
  pendingQueue = [];
}
