interface Control {
  label: string;
  status: "pass" | "warn" | "info";
  detail: string;
}

const CONTROLS: Control[] = [
  {
    label: "Access token in memory",
    status: "pass",
    detail: "Stored in Zustand store, never written to localStorage or sessionStorage",
  },
  {
    label: "Refresh token in HttpOnly cookie",
    status: "pass",
    detail: "Set via Set-Cookie with HttpOnly + SameSite=Strict; inaccessible to JS",
  },
  {
    label: "JWT refresh token rotation",
    status: "pass",
    detail: "Every /refresh call issues a new JTI and blacklists the previous one",
  },
  {
    label: "Access token revocation on logout",
    status: "pass",
    detail: "JTI added to revokedAccessJtis set; every protected route validates against it",
  },
  {
    label: "Rate limiting on auth endpoints",
    status: "pass",
    detail: "/api/auth/login capped at 5 req/min per IP; refresh at 20 req/min",
  },
  {
    label: "Content Security Policy (CSP)",
    status: "pass",
    detail: "Helmet configures script-src 'self', object-src 'none', default-src 'self'",
  },
  {
    label: "Private key never exported",
    status: "pass",
    detail: "WebCrypto generateKey called with extractable: false — private key stays in browser",
  },
  {
    label: "XSS input sanitization",
    status: "pass",
    detail: "Key name validated against /[<>\"'`\\\\]/ before persistence; returns 400 on violation",
  },
  {
    label: "Absolute session ceiling",
    status: "pass",
    detail: "sessionIat embedded in refresh token; /refresh rejects tokens older than 7 days",
  },
  {
    label: "CORS restricted to known origins",
    status: "pass",
    detail: "Only localhost:3000–3003 allowed in development; production uses FRONTEND_URL env var",
  },
  {
    label: "PQC provider (Dilithium)",
    status: "warn",
    detail: "DilithiumProvider is a stub — ECDH P-256 used in practice; real PQC not yet integrated",
  },
  {
    label: "Persistent token revocation",
    status: "warn",
    detail: "revokedAccessJtis and revokedRefreshJtis reset on server restart — in-memory only",
  },
];

const statusConfig = {
  pass: {
    dot: "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]",
    badge: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    label: "PASS",
  },
  warn: {
    dot: "bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]",
    badge: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    label: "WARN",
  },
  info: {
    dot: "bg-sky-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]",
    badge: "border-sky-400/30 bg-sky-400/10 text-sky-300",
    label: "INFO",
  },
};

export const CONTROLS_LIST = CONTROLS;

export default function SecurityOverviewCard() {
  const passing = CONTROLS.filter((c) => c.status === "pass").length;

  return (
    <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-cyan-950/20 md:p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-cyan-100">
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
            Security Controls
          </div>
          <h2 className="text-xl font-black tracking-tight text-white">Security Overview</h2>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-2 text-center">
          <p className="text-2xl font-black tabular-nums text-emerald-300">{passing}/{CONTROLS.length}</p>
          <p className="text-[9px] uppercase tracking-widest text-slate-500">passing</p>
        </div>
      </div>

      <div className="space-y-2">
        {CONTROLS.map((control) => {
          const cfg = statusConfig[control.status];
          return (
            <div
              key={control.label}
              className="group flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 transition-all hover:border-white/10 hover:bg-white/[0.04]"
            >
              <span
                className={`mt-1 h-2 w-2 shrink-0 rounded-full ${cfg.dot}`}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-200">{control.label}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{control.detail}</p>
              </div>
              <span
                className={`shrink-0 self-start rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${cfg.badge}`}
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
