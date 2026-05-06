import { lazy, Suspense } from "react";
import ErrorBoundary from "../components/ErrorBoundary";
import { useAuthStore } from "../features/auth/authStore";

// Lazy-loaded Vue 3 remote via Module Federation.
// admin-app must be built and served at localhost:3002 before this resolves.
const AdminAppRemote = lazy(() => import("admin_app/AdminApp"));

export default function AdminApp() {
  const accessToken = useAuthStore((state) => state.accessToken);

  return (
    <ErrorBoundary remoteName="Admin App">
      <Suspense
        fallback={
          <div className="flex items-center justify-center h-64 text-gray-400">
            <span className="animate-pulse">Loading Admin Dashboard…</span>
          </div>
        }
      >
        <AdminAppRemote accessToken={accessToken} />
      </Suspense>
    </ErrorBoundary>
  );
}
