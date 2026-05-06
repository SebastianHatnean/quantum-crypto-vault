import { defineStore } from "pinia";
import { computed, ref } from "vue";
import { getRecentActivity, getStats } from "../services/stats.service";
import type { ActivityPoint, AuditRecord } from "../types/stats";

export const useStatsStore = defineStore("stats", () => {
  const totalKeys = ref(0);
  const keysToday = ref(0);
  const activityLast7Days = ref<ActivityPoint[]>([]);
  const recentActivity = ref<AuditRecord[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const hasActivity = computed(() => recentActivity.value.length > 0);

  async function fetchStats(): Promise<void> {
    isLoading.value = true;
    error.value = null;

    try {
      const [stats, audit] = await Promise.all([getStats(), getRecentActivity()]);
      totalKeys.value = stats.totalKeys;
      keysToday.value = stats.keysToday;
      activityLast7Days.value = stats.activityLast7Days;
      recentActivity.value = audit;
    } catch {
      error.value = "Failed to load admin dashboard data.";
    } finally {
      isLoading.value = false;
    }
  }

  return {
    totalKeys,
    keysToday,
    activityLast7Days,
    recentActivity,
    isLoading,
    error,
    hasActivity,
    fetchStats,
  };
});
