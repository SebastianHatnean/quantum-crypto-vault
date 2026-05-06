import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./useAuth";

const securityHighlights = [
  "HttpOnly Cookies",
  "WebCrypto Keys",
  "Micro-Frontend UI",
];

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      await login({ email, password });
      navigate("/vault");
    } catch {
      setError("Invalid credentials. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#030712] px-4 py-10 text-slate-100">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(34,211,238,0.22),transparent_28%),radial-gradient(circle_at_80%_10%,rgba(124,58,237,0.2),transparent_30%),radial-gradient(circle_at_50%_100%,rgba(16,185,129,0.12),transparent_32%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.045)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(circle_at_center,black,transparent_72%)]" />

      <div className="relative grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden lg:block">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm font-medium text-cyan-100">
            <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_14px_rgba(103,232,249,0.9)]" />
            Post-quantum security operations
          </div>
          <h1 className="max-w-xl text-5xl font-black leading-tight tracking-tight text-white">
            Enterprise key control for the quantum era.
          </h1>
          <p className="mt-5 max-w-lg text-base leading-7 text-slate-400">
            Monitor cryptographic assets, generate browser-safe keys, and audit
            sensitive activity from one hardened command center.
          </p>
          <div className="mt-8 grid max-w-lg grid-cols-3 gap-3">
            {securityHighlights.map((item) => (
              <div
                key={item}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-4 text-xs font-black uppercase tracking-wide text-slate-300 shadow-2xl shadow-black/20 transition-all duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-cyan-300/[0.08] hover:text-cyan-50 hover:shadow-cyan-500/20"
              >
                <span className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <span className="relative block">{item}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="w-full rounded-[2rem] border border-white/10 bg-slate-900/70 p-2 shadow-2xl shadow-cyan-950/40 backdrop-blur-2xl">
          <div className="rounded-[1.55rem] border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-8 md:p-10">
            {/* Header */}
            <div className="mb-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400 text-xl font-black text-slate-950 shadow-lg shadow-cyan-500/30">
                Q
              </div>
              <h1 className="bg-gradient-to-r from-cyan-200 via-sky-300 to-violet-300 bg-clip-text text-3xl font-black tracking-tight text-transparent">
                Quantum Crypto Vault
              </h1>
              <p className="mt-2 text-sm text-slate-400">
                Sign in to the post-quantum cryptographic control plane.
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              {/* Error alert — role="alert" notifies screen readers immediately */}
              {error && (
                <div
                  role="alert"
                  className="mb-5 rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                >
                  {error}
                </div>
              )}

              <div className="mb-4">
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-300"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3.5 text-slate-100 outline-none transition-all placeholder:text-slate-600 focus:border-cyan-300/70 focus:ring-4 focus:ring-cyan-400/15"
                  autoComplete="email"
                  required
                  aria-required="true"
                />
              </div>

              <div className="mb-6">
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-300"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-3.5 text-slate-100 outline-none transition-all placeholder:text-slate-600 focus:border-cyan-300/70 focus:ring-4 focus:ring-cyan-400/15"
                  autoComplete="current-password"
                  required
                  aria-required="true"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full rounded-2xl bg-gradient-to-r from-cyan-300 to-sky-500 px-4 py-3.5 font-black text-slate-950 shadow-lg shadow-cyan-500/25 transition-all hover:scale-[1.01] hover:shadow-cyan-500/40 disabled:scale-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Verifying secure session..." : "Sign in"}
              </button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-500">
              Internal Security Tool - Authorized access only
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
