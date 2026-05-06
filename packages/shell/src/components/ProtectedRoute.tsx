import { Navigate, Outlet } from "react-router-dom";
import { useAuthStore } from "../features/auth/authStore";

// Route guard — reads user from the in-memory Zustand store.
// If no user is present (not logged in, or cleared on logout/refresh-failure),
// React Router replaces the current history entry with /login so the browser
// back button doesn't lead back to a protected page.
export default function ProtectedRoute() {
  const user = useAuthStore((state) => state.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
