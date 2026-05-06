import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, beforeEach } from "vitest";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuthStore } from "../features/auth/authStore";

// ── Helpers ────────────────────────────────────────────────────────────────

function renderScenario(authenticated: boolean) {
  if (authenticated) {
    useAuthStore.setState({
      accessToken: "test-access-token",
      user: { id: "1", email: "admin@quantumcryptovault.com" },
    });
  }

  return render(
    <MemoryRouter initialEntries={["/protected"]}>
      <Routes>
        <Route path="/login" element={<div>Login Page</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/protected" element={<div>Protected Content</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

// ── Tests ──────────────────────────────────────────────────────────────────

describe("ProtectedRoute", () => {
  beforeEach(() => {
    // Reset auth state to unauthenticated before every test
    useAuthStore.setState({ accessToken: null, user: null });
  });

  it("redirects to /login when the user is not authenticated", () => {
    renderScenario(false);
    expect(screen.getByText("Login Page")).toBeInTheDocument();
    expect(screen.queryByText("Protected Content")).not.toBeInTheDocument();
  });

  it("renders children when the user is authenticated", () => {
    renderScenario(true);
    expect(screen.getByText("Protected Content")).toBeInTheDocument();
    expect(screen.queryByText("Login Page")).not.toBeInTheDocument();
  });
});
