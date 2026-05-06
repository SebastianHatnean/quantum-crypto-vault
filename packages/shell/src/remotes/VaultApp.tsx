import { lazy, Suspense } from "react";
import ErrorBoundary from "../components/ErrorBoundary";
import { useAuthStore } from "../features/auth/authStore";

// Lazy-loaded Angular 19 remote via Module Federation.
// vault-app must be built and served at localhost:3001 before this resolves.
// The ErrorBoundary catches any federation loading failures gracefully.
const VaultAppRemote = lazy(() => import("vault_app/VaultApp"));

export default function VaultApp() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return (
    <ErrorBoundary remoteName="Vault App">
      <Suspense
        fallback={
          <div className="flex items-center justify-center h-64 text-gray-400">
            <span className="animate-pulse">Loading Key Vault…</span>
          </div>
        }
      >
        <VaultAppRemote accessToken={accessToken} />
      </Suspense>
    </ErrorBoundary>
  );
}
