import { beforeEach, describe, expect, it, vi } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { useStatsStore } from "../stores/stats.store";

vi.mock("../services/stats.service", () => ({
  getStats: vi.fn(async () => ({
    totalKeys: 4,
    keysToday: 2,
    activityLast7Days: [{ date: "2026-05-06", count: 2 }],
  })),
  getRecentActivity: vi.fn(async () => [
    {
      id: "audit-1",
      action: "KEY_GENERATED",
      keyId: "key-1",
      timestamp: "2026-05-06T10:00:00.000Z",
      userId: "1",
    },
  ]),
}));

describe("stats store", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("loads dashboard stats and recent activity", async () => {
    const store = useStatsStore();

    await store.fetchStats();

    expect(store.totalKeys).toBe(4);
    expect(store.keysToday).toBe(2);
    expect(store.activityLast7Days).toHaveLength(1);
    expect(store.recentActivity).toHaveLength(1);
    expect(store.hasActivity).toBe(true);
    expect(store.error).toBeNull();
    expect(store.isLoading).toBe(false);
  });
});
