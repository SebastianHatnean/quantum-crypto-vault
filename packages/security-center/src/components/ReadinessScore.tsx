interface ReadinessScoreProps {
  score: number;
}

export default function ReadinessScore({ score }: ReadinessScoreProps) {
  const color =
    score >= 85 ? "text-emerald-300" : score >= 60 ? "text-amber-300" : "text-red-300";
  const ringColor =
    score >= 85
      ? "stroke-emerald-400"
      : score >= 60
        ? "stroke-amber-400"
        : "stroke-red-400";
  const glowColor =
    score >= 85
      ? "shadow-[0_0_40px_rgba(52,211,153,0.25)]"
      : score >= 60
        ? "shadow-[0_0_40px_rgba(251,191,36,0.25)]"
        : "shadow-[0_0_40px_rgba(248,113,113,0.25)]";

  const label = score >= 85 ? "Production-Ready" : score >= 60 ? "Mostly Hardened" : "Needs Attention";
  const circumference = 2 * Math.PI * 44;
  const dashOffset = circumference * (1 - score / 100);

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-[2rem] border border-white/10 bg-slate-950/70 p-8 shadow-2xl ${glowColor}`}
    >
      <p className="mb-4 text-[10px] uppercase tracking-[0.28em] text-slate-500">
        Security Readiness Score
      </p>

      <div className="relative h-32 w-32">
        <svg
          className="h-full w-full -rotate-90"
          viewBox="0 0 100 100"
          role="img"
          aria-label={`Security readiness score: ${score} out of 100 — ${label}`}
        >
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-white/5"
          />
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className={`transition-all duration-700 ${ringColor}`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
          <span className={`text-4xl font-black tabular-nums ${color}`}>{score}</span>
          <span className="text-[9px] uppercase tracking-widest text-slate-500">/ 100</span>
        </div>
      </div>

      <p className={`mt-4 text-sm font-bold ${color}`}>{label}</p>
      <p className="mt-1 text-center text-[11px] text-slate-500">
        Based on {score >= 85 ? "all" : "most"} security controls passing
      </p>
    </div>
  );
}
