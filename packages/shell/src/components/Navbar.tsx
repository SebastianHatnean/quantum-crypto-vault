import { NavLink } from "react-router-dom";
import { useUIStore } from "../stores/uiStore";
import { useAuth } from "../features/auth/useAuth";

// Extracted at module level — no component state is captured, so this never needs to
// be recreated on re-renders or wrapped in useCallback.
function navLinkClass({ isActive }: { isActive: boolean }): string {
  return `rounded-full px-4 py-2 text-sm font-bold tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/80 md:px-5 ${
    isActive
      ? "bg-cyan-300 text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.35)]"
      : "text-slate-400 hover:bg-white/10 hover:text-slate-100"
  }`;
}

export default function Navbar() {
  // Single access point for auth state — useAuth is the facade over authStore
  const { user, logout } = useAuth();
  const { sidebarOpen, toggleSidebar } = useUIStore();

  return (
    <header className="relative z-20 border-b border-white/10 bg-slate-950/70 backdrop-blur-2xl">
      <nav
        className="relative mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:min-h-[64px] md:flex-nowrap md:px-8"
        aria-label="Main navigation"
      >
        {/* Left: logo + sidebar toggle */}
        <div className="z-10 flex min-w-0 items-center gap-3">
          <button
            onClick={toggleSidebar}
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-400 transition-all hover:border-cyan-300/40 hover:text-cyan-200 hover:shadow-lg hover:shadow-cyan-500/10"
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            <span aria-hidden="true">☰</span>
          </button>
          <div>
            <span className="block bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-300 bg-clip-text text-base font-black tracking-tight text-transparent">
              Quantum Crypto Vault
            </span>
            <span className="hidden text-[10px] uppercase tracking-[0.32em] text-slate-500 sm:block">
              PQC Command Center
            </span>
          </div>
        </div>

        {/* Centre: app navigation links */}
        <div className="order-3 flex w-full justify-center md:absolute md:left-1/2 md:top-1/2 md:order-none md:w-auto md:-translate-x-1/2 md:-translate-y-1/2">
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-slate-900/80 p-1 shadow-2xl shadow-black/30 ring-1 ring-cyan-300/10 backdrop-blur-xl">
            <NavLink to="/vault" className={navLinkClass}>
              Key Vault
            </NavLink>
            <NavLink to="/admin" className={navLinkClass}>
              Admin
            </NavLink>
            <NavLink to="/security" className={navLinkClass}>
              Security
            </NavLink>
          </div>
        </div>

        {/* Right: current user + logout */}
        <div className="z-10 ml-auto flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-emerald-300/20 bg-emerald-400/10 px-3 py-1.5 lg:flex">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.9)]" />
            <span className="text-sm text-slate-300">{user?.email}</span>
          </div>
          <button
            onClick={() => void logout()}
            className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm font-semibold text-slate-300 transition-all hover:border-red-300/40 hover:bg-red-500/10 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300/70"
            aria-label="Logout"
          >
            Logout
          </button>
        </div>
      </nav>
    </header>
  );
}
