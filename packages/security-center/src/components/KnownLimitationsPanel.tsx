interface Limitation {
  title: string;
  detail: string;
  severity: "medium" | "low" | "info";
}

const LIMITATIONS: Limitation[] = [
  {
    title: "In-memory database",
    detail: "All keys and audit records live in process memory. A backend restart wipes all data. Not suitable for production without a persistent store (PostgreSQL, DynamoDB, etc.).",
    severity: "medium",
  },
  {
    title: "PQC provider is stubbed",
    detail: "DilithiumProvider exists as an interface placeholder. All cryptographic operations use ECDH P-256 via WebCrypto API. Real post-quantum algorithms (CRYSTALS-Dilithium, FALCON) are not yet integrated.",
    severity: "medium",
  },
  {
    title: "Token revocation resets on restart",
    detail: "revokedAccessJtis and revokedRefreshJtis are in-memory Sets. Any revoked tokens become valid again after a server restart. Production requires a distributed cache (Redis) or DB-backed revocation list.",
    severity: "medium",
  },
  {
    title: "Single backend instance",
    detail: "No horizontal scaling, load balancing, or failover. Session state is process-local. A second backend instance would not share the revocation sets or in-memory key store.",
    severity: "low",
  },
  {
    title: "No persistent audit retention",
    detail: "Audit log is stored in memory alongside keys. All forensic history is lost on restart. A production deployment requires write-once, append-only audit storage with tamper-evidence.",
    severity: "low",
  },
  {
    title: "Hardcoded single user",
    detail: "Authentication accepts only admin@quantumcryptovault.com / password123. No user management, password hashing (bcrypt), or multi-tenant support is implemented.",
    severity: "info",
  },
  {
    title: "No audit log pagination",
    detail: "GET /api/audit returns all records without pagination or filtering. High-volume environments would see unbounded response sizes.",
    severity: "info",
  },
];

const severityConfig = {
  medium: {
    dot: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]",
    badge: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    label: "MEDIUM",
  },
  low: {
    dot: "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.7)]",
    badge: "border-sky-400/30 bg-sky-400/10 text-sky-300",
    label: "LOW",
  },
  info: {
    dot: "bg-slate-400",
    badge: "border-slate-400/30 bg-slate-400/10 text-slate-400",
    label: "INFO",
  },
};

export default function KnownLimitationsPanel() {
  return (
    <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-amber-950/10 md:p-8">
      <div className="mb-6">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-amber-300/20 bg-amber-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-amber-100">
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
          Known Limitations
        </div>
        <h2 className="text-xl font-black tracking-tight text-white">Platform Constraints</h2>
        <p className="mt-1 text-xs text-slate-500">
          Portfolio-scope trade-offs — acknowledged and intentional
        </p>
      </div>

      <div className="space-y-2">
        {LIMITATIONS.map((item) => {
          const cfg = severityConfig[item.severity];
          return (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 transition-all hover:border-white/10 hover:bg-white/[0.04]"
            >
              <span className={`mt-1 h-2 w-2 shrink-0 rounded-full ${cfg.dot}`} aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-200">{item.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{item.detail}</p>
              </div>
              <span className={`shrink-0 self-start rounded-full border px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${cfg.badge}`}>
                {cfg.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
