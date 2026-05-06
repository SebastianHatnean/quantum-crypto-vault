import { useEffect, useState } from "react";
import { getBackendHealth } from "../services/backend.service";

interface ServiceStatus {
  name: string;
  status: "up" | "down" | "checking";
  detail: string;
  port: number;
}

const STATIC_SERVICES: ServiceStatus[] = [
  { name: "Shell (Host App)", status: "up", detail: "React 18 · Vite · Module Federation HOST", port: 3000 },
  { name: "Vault App", status: "up", detail: "Angular 19 · Standalone Components · MF Remote", port: 3001 },
  { name: "Admin App", status: "up", detail: "Vue 3 · Pinia · MF Remote", port: 3002 },
  { name: "Security Center", status: "up", detail: "React 18 · Vite · MF Remote (this app)", port: 3003 },
];

const statusConfig = {
  up: {
    dot: "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]",
    badge: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    label: "UP",
  },
  down: {
    dot: "bg-red-400 shadow-[0_0_10px_rgba(248,113,113,0.8)]",
    badge: "border-red-400/30 bg-red-400/10 text-red-300",
    label: "DOWN",
  },
  checking: {
    dot: "bg-amber-400 animate-pulse shadow-[0_0_10px_rgba(251,191,36,0.6)]",
    badge: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    label: "...",
  },
};

export default function SystemHealthPanel() {
  const [backendStatus, setBackendStatus] = useState<"up" | "down" | "checking">("checking");
  const [backendDetail, setBackendDetail] = useState("Checking…");

  useEffect(() => {
    const controller = new AbortController();

    getBackendHealth(controller.signal)
      .then(({ status, uptime }) => {
        const uptimeStr = uptime != null ? ` · ${Math.round(uptime)}s uptime` : "";
        setBackendStatus("up");
        setBackendDetail(`Node.js · Express · status: ${status}${uptimeStr}`);
      })
      .catch((err: unknown) => {
        if (err instanceof Error && err.name === "AbortError") return;
        setBackendStatus("down");
        setBackendDetail("Could not reach /api/health — ensure backend is running on :4000");
      });

    return () => controller.abort();
  }, []);

  const backend: ServiceStatus = {
    name: "Backend API",
    status: backendStatus,
    detail: backendDetail,
    port: 4000,
  };

  const allServices = [backend, ...STATIC_SERVICES];
  const upCount = allServices.filter((s) => s.status === "up").length;

  return (
    <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-violet-950/20 md:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-violet-100">
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 14.25h13.5m-13.5 0a3 3 0 01-3-3m3 3a3 3 0 100 6h13.5a3 3 0 100-6m-13.5 0V11.25m13.5 3V11.25m0 0a3 3 0 00-3-3h-7.5a3 3 0 00-3 3m13.5 0V9a3 3 0 00-3-3h-7.5a3 3 0 00-3 3v2.25" />
            </svg>
            System Health
          </div>
          <h2 className="text-xl font-black tracking-tight text-white">Service Status</h2>
        </div>
        <div
          className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2 text-center"
          aria-live="polite"
          aria-label="System health status"
        >
          <p className="text-2xl font-black tabular-nums text-emerald-300">{upCount}/{allServices.length}</p>
          <p className="text-[9px] uppercase tracking-widest text-slate-500">services up</p>
        </div>
      </div>

      <div className="space-y-2">
        {allServices.map((service) => {
          const cfg = statusConfig[service.status];
          return (
            <div
              key={service.name}
              className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 transition-all hover:border-white/10 hover:bg-white/[0.04]"
            >
              <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${cfg.dot}`} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-200">{service.name}</p>
                  <span className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] text-slate-500">
                    :{service.port}
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{service.detail}</p>
              </div>
              <span
                className={`shrink-0 self-start rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${cfg.badge}`}
                aria-label={`${service.name} status: ${cfg.label}`}
              >
                {cfg.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
