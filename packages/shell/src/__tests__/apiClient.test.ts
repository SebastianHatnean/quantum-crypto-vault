import axios from "axios";
import MockAdapter from "axios-mock-adapter";
import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";
import { apiClient, _resetRefreshState } from "../lib/apiClient";
import { useAuthStore } from "../features/auth/authStore";

// ── Mocks ──────────────────────────────────────────────────────────────────

// Mock the auth store so we can assert on setAccessToken / clearAuth calls
// without needing a real React tree.
vi.mock("../features/auth/authStore", () => {
  const setAccessToken = vi.fn();
  const clearAuth = vi.fn();
  const store = {
    getState: () => ({
      accessToken: "initial-token",
      setAccessToken,
      clearAuth,
    }),
  };
  return { useAuthStore: store };
});

// Intercept requests on the exported apiClient instance
const mock = new MockAdapter(apiClient);

// Intercept the bare axios.post used internally for the /refresh call
const axiosPostSpy = vi.spyOn(axios, "post");

// ── Helpers ────────────────────────────────────────────────────────────────

const storeActions = () => useAuthStore.getState();

// ── Setup / Teardown ───────────────────────────────────────────────────────

beforeEach(() => {
  mock.reset();
  vi.clearAllMocks();
  _resetRefreshState();

  // Default: the store reports the current access token
  (useAuthStore.getState as ReturnType<typeof vi.fn>).mockReturnValue?.({
    accessToken: "initial-token",
    setAccessToken: storeActions().setAccessToken,
    clearAuth: storeActions().clearAuth,
  });
});

afterEach(() => {
  mock.reset();
  _resetRefreshState();
});

// ── Tests ──────────────────────────────────────────────────────────────────

describe("apiClient — 401 refresh and retry", () => {
  it("retries the original request with the new token after a successful refresh", async () => {
    // First call: 401. Second call (retry): 200
    mock
      .onGet("/api/keys")
      .replyOnce(401)
      .onGet("/api/keys")
      .replyOnce(200, [{ id: "k1" }]);

    axiosPostSpy.mockResolvedValueOnce({
      data: { accessToken: "refreshed-token" },
    });

    const res = await apiClient.get("/api/keys");

    expect(res.status).toBe(200);
    expect(res.data).toEqual([{ id: "k1" }]);
    expect(storeActions().setAccessToken).toHaveBeenCalledWith("refreshed-token");
    expect(axiosPostSpy).toHaveBeenCalledWith(
      expect.stringContaining("/api/auth/refresh"),
      {},
      expect.objectContaining({ withCredentials: true }),
    );
  });

  it("does not retry the same request more than once (_retry flag)", async () => {
    // Both calls return 401 — the retry itself 401s, so we must not loop
    mock.onGet("/api/keys").reply(401);

    axiosPostSpy.mockResolvedValueOnce({
      data: { accessToken: "refreshed-token" },
    });

    await expect(apiClient.get("/api/keys")).rejects.toThrow();

    // axios.post (refresh) called once, not infinitely
    expect(axiosPostSpy).toHaveBeenCalledTimes(1);
  });

  it("calls clearAuth and rejects when the refresh request itself fails", async () => {
    mock.onGet("/api/keys").reply(401);

    axiosPostSpy.mockRejectedValueOnce(new Error("Refresh failed"));

    await expect(apiClient.get("/api/keys")).rejects.toThrow();

    expect(storeActions().clearAuth).toHaveBeenCalled();
    expect(storeActions().setAccessToken).not.toHaveBeenCalled();
  });
});

describe("apiClient — concurrent 401 deduplication", () => {
  it("fires the refresh endpoint only once when multiple requests 401 simultaneously", async () => {
    // All three routes return 401 once, then 200
    mock
      .onGet("/api/keys").replyOnce(401).onGet("/api/keys").replyOnce(200, [])
      .onGet("/api/stats").replyOnce(401).onGet("/api/stats").replyOnce(200, {})
      .onGet("/api/audit").replyOnce(401).onGet("/api/audit").replyOnce(200, []);

    let refreshCalls = 0;
    axiosPostSpy.mockImplementation(() => {
      refreshCalls++;
      return Promise.resolve({ data: { accessToken: "shared-refreshed-token" } });
    });

    const [r1, r2, r3] = await Promise.all([
      apiClient.get("/api/keys"),
      apiClient.get("/api/stats"),
      apiClient.get("/api/audit"),
    ]);

    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r3.status).toBe(200);

    // Only one refresh call despite three concurrent 401s
    expect(refreshCalls).toBe(1);
    expect(storeActions().setAccessToken).toHaveBeenCalledTimes(1);
    expect(storeActions().setAccessToken).toHaveBeenCalledWith("shared-refreshed-token");
  });

  it("rejects all queued requests if the single refresh call fails", async () => {
    mock
      .onGet("/api/keys").replyOnce(401)
      .onGet("/api/stats").replyOnce(401);

    axiosPostSpy.mockRejectedValue(new Error("Refresh network error"));

    const results = await Promise.allSettled([
      apiClient.get("/api/keys"),
      apiClient.get("/api/stats"),
    ]);

    expect(results[0].status).toBe("rejected");
    expect(results[1].status).toBe("rejected");
    expect(storeActions().clearAuth).toHaveBeenCalled();
  });
});

describe("apiClient — non-401 errors pass through", () => {
  it("does not attempt a refresh on a 403 response", async () => {
    mock.onGet("/api/keys").reply(403, { error: "Forbidden" });

    await expect(apiClient.get("/api/keys")).rejects.toThrow();

    expect(axiosPostSpy).not.toHaveBeenCalled();
    expect(storeActions().clearAuth).not.toHaveBeenCalled();
  });

  it("does not attempt a refresh on a 500 response", async () => {
    mock.onGet("/api/keys").reply(500, { error: "Internal server error" });

    await expect(apiClient.get("/api/keys")).rejects.toThrow();

    expect(axiosPostSpy).not.toHaveBeenCalled();
  });
});
