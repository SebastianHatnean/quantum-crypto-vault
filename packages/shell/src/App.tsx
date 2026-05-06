import { useState } from "react";
import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import LoginPage from "./features/auth/LoginPage";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import SessionTimeoutModal from "./components/SessionTimeoutModal";
import VaultApp from "./remotes/VaultApp";
import AdminApp from "./remotes/AdminApp";
import SecurityCenter from "./remotes/SecurityCenter";
import { useIdleTimer } from "./hooks/useIdleTimer";

// Renders the shared chrome (Navbar, main content area, session timeout modal).
// Only mounted when the user is authenticated (nested under ProtectedRoute).
function AuthenticatedLayout() {
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);

  // After 5 minutes of inactivity, show the timeout warning
  useIdleTimer(() => setShowTimeoutModal(true));

  return (
    <div className="min-h-screen overflow-hidden bg-[#050816] text-slate-100 flex flex-col relative">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_10%,rgba(34,211,238,0.18),transparent_32%),radial-gradient(circle_at_85%_0%,rgba(99,102,241,0.18),transparent_30%),linear-gradient(135deg,rgba(15,23,42,0.92),rgba(2,6,23,0.98))]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/70 to-transparent" />
      {/* Skip link — first focusable element, hidden until focused via keyboard */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-cyan-500 focus:text-gray-900 focus:px-4 focus:py-2 focus:rounded-lg focus:font-semibold"
      >
        Skip to main content
      </a>
      <Navbar />

      <main className="relative z-10 flex-1 px-4 py-5 md:px-8 md:py-8" id="main-content">
        <div className="mx-auto max-w-7xl">
          <Outlet />
        </div>
      </main>

      {showTimeoutModal && (
        <SessionTimeoutModal onContinue={() => setShowTimeoutModal(false)} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public route */}
      <Route path="/login" element={<LoginPage />} />

      {/* All routes below require authentication */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AuthenticatedLayout />}>
          {/* Default redirect from / to /vault */}
          <Route index element={<Navigate to="/vault" replace />} />
          <Route path="/vault" element={<VaultApp />} />
          <Route path="/admin" element={<AdminApp />} />
          <Route path="/security" element={<SecurityCenter />} />
        </Route>
      </Route>

      {/* Catch-all — send unknown paths to vault (ProtectedRoute handles auth check) */}
      <Route path="*" element={<Navigate to="/vault" replace />} />
    </Routes>
  );
}
