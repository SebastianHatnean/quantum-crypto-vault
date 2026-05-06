import "./styles.css";
import SecurityOverviewCard, { CONTROLS_LIST } from "./components/SecurityOverviewCard";
import SystemHealthPanel from "./components/SystemHealthPanel";
import KnownLimitationsPanel from "./components/KnownLimitationsPanel";
import RecommendationsPanel from "./components/RecommendationsPanel";
import ReadinessScore from "./components/ReadinessScore";

const PASSING = CONTROLS_LIST.filter((c) => c.status === "pass").length;
const SCORE = Math.round((PASSING / CONTROLS_LIST.length) * 100);

export default function App() {
  return (
    <div className="min-h-screen text-slate-100">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <header className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-cyan-950/20 md:p-8">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(34,211,238,0.15),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(99,102,241,0.15),transparent_28%)]" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-cyan-100">
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                </svg>
                Security Posture
              </div>
              <h1 className="text-4xl font-black tracking-tight text-white md:text-5xl">
                Security Center
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400 md:text-base">
                Platform-wide security posture: active controls, service health, known constraints,
                and the roadmap toward a production-grade post-quantum deployment.
              </p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <div className="rounded-2xl border border-cyan-300/20 bg-cyan-400/10 px-4 py-3 text-right">
                <p className="text-[10px] uppercase tracking-[0.22em] text-cyan-200/70">Architecture</p>
                <p className="mt-1 text-sm font-black text-cyan-200">React · MF Remote · Port 3003</p>
              </div>
            </div>
          </div>
        </header>

        {/* Score + Health row */}
        <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
          <ReadinessScore score={SCORE} />
          <SystemHealthPanel />
        </div>

        {/* Security Controls */}
        <SecurityOverviewCard />

        {/* Limitations + Recommendations */}
        <div className="grid gap-6 lg:grid-cols-2">
          <KnownLimitationsPanel />
          <RecommendationsPanel />
        </div>

      </div>
    </div>
  );
}
