import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi, describe, it, expect, beforeEach } from "vitest";
import LoginPage from "../features/auth/LoginPage";

// ── Mocks ──────────────────────────────────────────────────────────────────

const mockLogin = vi.fn();
vi.mock("../features/auth/useAuth", () => ({
  useAuth: () => ({ login: mockLogin }),
}));

const mockNavigate = vi.fn();
vi.mock("react-router-dom", async () => {
  const actual =
    await vi.importActual<typeof import("react-router-dom")>("react-router-dom");
  return { ...actual, useNavigate: () => mockNavigate };
});

// ── Helpers ────────────────────────────────────────────────────────────────

function renderLoginPage() {
  return render(
    <MemoryRouter>
      <LoginPage />
    </MemoryRouter>,
  );
}

// ── Tests ──────────────────────────────────────────────────────────────────

describe("LoginPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows an error alert when credentials are rejected", async () => {
    mockLogin.mockRejectedValueOnce(new Error("Unauthorized"));

    renderLoginPage();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "wrong@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "badpassword" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        /invalid credentials/i,
      );
    });
  });

  it("navigates to /vault on successful login", async () => {
    mockLogin.mockResolvedValueOnce(undefined);

    renderLoginPage();

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "admin@quantumcryptovault.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith("/vault");
    });
  });

  it("disables the submit button while the login request is in-flight", async () => {
    // Never resolves — simulates a slow network
    mockLogin.mockImplementation(() => new Promise(() => {}));

    renderLoginPage();

    const button = screen.getByRole("button", { name: /sign in/i });
    fireEvent.click(button);

    await waitFor(() => {
      expect(button).toBeDisabled();
    });
  });
});
