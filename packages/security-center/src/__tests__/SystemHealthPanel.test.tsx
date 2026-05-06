import { render, screen, waitFor } from "@testing-library/react";
import { vi, beforeEach } from "vitest";
import SystemHealthPanel from "../components/SystemHealthPanel";
import * as backendService from "../services/backend.service";

describe("SystemHealthPanel", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders all 5 services", async () => {
    vi.spyOn(backendService, "getBackendHealth").mockResolvedValue({
      status: "ok",
      uptime: 120,
    });

    render(<SystemHealthPanel />);

    await waitFor(() => {
      expect(screen.getByText("Backend API")).toBeInTheDocument();
    });

    expect(screen.getByText("Shell (Host App)")).toBeInTheDocument();
    expect(screen.getByText("Vault App")).toBeInTheDocument();
    expect(screen.getByText("Admin App")).toBeInTheDocument();
    expect(screen.getByText("Security Center")).toBeInTheDocument();
  });

  it("shows backend as DOWN when health check fails", async () => {
    vi.spyOn(backendService, "getBackendHealth").mockRejectedValue(
      new Error("Network error"),
    );

    render(<SystemHealthPanel />);

    await waitFor(() => {
      expect(
        screen.getByLabelText(/Backend API status: DOWN/i),
      ).toBeInTheDocument();
    });
  });

  it("shows 5/5 services up when backend is healthy", async () => {
    vi.spyOn(backendService, "getBackendHealth").mockResolvedValue({
      status: "ok",
      uptime: 60,
    });

    render(<SystemHealthPanel />);

    await waitFor(() => {
      expect(screen.getByText("5/5")).toBeInTheDocument();
    });
  });
});
