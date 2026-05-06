import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import type { AuditRecord, StatsResponse } from "../types/stats";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

interface RetryableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let accessToken: string | null = null;
let refreshPromise: Promise<string> | null = null;

const client: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

function setToken(token: string | null): void {
  accessToken = token;
}

// Syncs auth token from the shell host so admin-app can call protected APIs
// immediately after mount, without waiting for a 401->refresh roundtrip.
export function setAccessToken(token: string | null): void {
  setToken(token);
}

async function refreshAccessToken(): Promise<string> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = axios
    .post<{ accessToken: string }>(
      `${API_BASE_URL}/api/auth/refresh`,
      {},
      { withCredentials: true },
    )
    .then((response) => {
      setToken(response.data.accessToken);
      // Notify the shell host so its Zustand authStore stays in sync with our rotated token.
      window.dispatchEvent(
        new CustomEvent('quantum-crypto-vault:token-refreshed', { detail: { accessToken: response.data.accessToken } }),
      );
      return response.data.accessToken;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

client.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const request = error.config as RetryableConfig | undefined;
    if (!request || request._retry || error.response?.status !== 401) {
      return Promise.reject(error);
    }

    request._retry = true;

    try {
      const token = await refreshAccessToken();
      request.headers.Authorization = `Bearer ${token}`;
      return client(request);
    } catch (refreshError) {
      setToken(null);
      return Promise.reject(refreshError);
    }
  },
);

export async function getStats(): Promise<StatsResponse> {
  const { data } = await client.get<StatsResponse>("/api/stats");
  return data;
}

export async function getRecentActivity(limit = 10): Promise<AuditRecord[]> {
  const { data } = await client.get<AuditRecord[]>("/api/audit");
  return data.slice(0, limit);
}
