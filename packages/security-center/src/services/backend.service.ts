export interface BackendHealth {
  status: string;
  uptime: number | null;
}

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export async function getBackendHealth(signal: AbortSignal): Promise<BackendHealth> {
  const res = await fetch(`${API_URL}/api/health`, { signal });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as { status?: string; uptime?: number };
  return {
    status: typeof data.status === "string" ? data.status : "ok",
    uptime: typeof data.uptime === "number" ? data.uptime : null,
  };
}
