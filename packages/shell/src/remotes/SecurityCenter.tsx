import { lazy, Suspense } from "react";
import ErrorBoundary from "../components/ErrorBoundary";

// Lazy-loaded React remote via Module Federation.
// security-center must be built and served at localhost:3003 before this resolves.
const SecurityCenterRemote = lazy(() => import("security_center/SecurityCenter"));

export default function SecurityCenter() {
  return (
    <ErrorBoundary remoteName="Security Center">
      <Suspense
        fallback={
          <div className="flex items-center justify-center h-64 text-gray-400">
            <span className="animate-pulse">Loading Security Center…</span>
          </div>
        }
      >
        <SecurityCenterRemote />
      </Suspense>
    </ErrorBoundary>
  );
}
