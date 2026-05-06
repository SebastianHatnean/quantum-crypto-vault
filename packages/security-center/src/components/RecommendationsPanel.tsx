interface Recommendation {
  title: string;
  detail: string;
  priority: "high" | "medium" | "low";
  category: string;
}

const RECOMMENDATIONS: Recommendation[] = [
  {
    title: "Integrate real PQC provider",
    detail: "Replace DilithiumProvider stub with liboqs Node.js bindings or a NIST-approved PQC library (CRYSTALS-Dilithium, FALCON, SPHINCS+). The crypto-agility layer is already in place — swap the provider.",
    priority: "high",
    category: "Cryptography",
  },
  {
    title: "Migrate to persistent storage",
    detail: "Replace the in-memory store with PostgreSQL (or DynamoDB for serverless). Key records and audit log must survive process restarts. Use an ORM like Drizzle or Prisma.",
    priority: "high",
    category: "Infrastructure",
  },
  {
    title: "Add Redis-backed token revocation",
    detail: "Move revokedAccessJtis and revokedRefreshJtis to a shared Redis instance. This enables horizontal scaling and persists the revocation list across restarts — critical for production JWT security.",
    priority: "high",
    category: "Security",
  },
  {
    title: "Implement RBAC",
    detail: "Introduce roles (admin, auditor, read-only) with per-route authorization. The current single-user model has no privilege separation. Use policy-based access control for fine-grained key visibility.",
    priority: "medium",
    category: "Access Control",
  },
  {
    title: "Add distributed tracing and metrics",
    detail: "Instrument the backend with OpenTelemetry. Export traces to Jaeger and metrics to Prometheus + Grafana. Critical for production observability of cryptographic operations.",
    priority: "medium",
    category: "Observability",
  },
  {
    title: "Add HSM integration",
    detail: "Route key generation through a Hardware Security Module (PKCS#11 interface). Private keys should never touch application memory. Cloud options: AWS CloudHSM, Azure Dedicated HSM.",
    priority: "medium",
    category: "Cryptography",
  },
  {
    title: "Implement write-once audit log",
    detail: "Use an append-only, tamper-evident store for audit records (WORM storage or a blockchain ledger). Ensure non-repudiation — audit entries must not be deletable by any actor.",
    priority: "medium",
    category: "Compliance",
  },
  {
    title: "Add end-to-end test suite",
    detail: "Implement Playwright or Cypress tests covering the full auth flow, key generation, and session timeout. The current test suite covers unit logic but not cross-app integration.",
    priority: "low",
    category: "Quality",
  },
];

const priorityConfig = {
  high: {
    dot: "bg-red-400 shadow-[0_0_8px_rgba(248,113,113,0.7)]",
    badge: "border-red-400/30 bg-red-400/10 text-red-300",
    label: "HIGH",
  },
  medium: {
    dot: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]",
    badge: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    label: "MED",
  },
  low: {
    dot: "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.7)]",
    badge: "border-sky-400/30 bg-sky-400/10 text-sky-300",
    label: "LOW",
  },
};

export default function RecommendationsPanel() {
  return (
    <div className="rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-sky-950/10 md:p-8">
      <div className="mb-6">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-sky-100">
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
          </svg>
          Recommendations
        </div>
        <h2 className="text-xl font-black tracking-tight text-white">Production Roadmap</h2>
        <p className="mt-1 text-xs text-slate-500">
          Prioritized steps toward a hardened, production-grade deployment
        </p>
      </div>

      <div className="space-y-2">
        {RECOMMENDATIONS.map((item, i) => {
          const cfg = priorityConfig[item.priority];
          return (
            <div
              key={item.title}
              className="flex items-start gap-3 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 transition-all hover:border-white/10 hover:bg-white/[0.04]"
            >
              <span className="mt-1 w-5 shrink-0 font-mono text-[10px] tabular-nums text-slate-600">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-slate-200">{item.title}</p>
                  <span className="rounded bg-white/5 px-1.5 py-0.5 text-[9px] text-slate-500">
                    {item.category}
                  </span>
                </div>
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
