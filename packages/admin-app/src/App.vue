<script setup lang="ts">
import { onMounted } from "vue";
import StatsCard from "./components/StatsCard.vue";
import ActivityChart from "./components/ActivityChart.vue";
import RecentActivity from "./components/RecentActivity.vue";
import { useStatsStore } from "./stores/stats.store";

const statsStore = useStatsStore();

onMounted(async () => {
  await statsStore.fetchStats();
});
</script>

<template>
  <div class="min-h-screen text-slate-100">
    <div class="mx-auto max-w-7xl space-y-6">
      <header class="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-violet-950/20 md:p-8">
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(34,211,238,0.18),transparent_30%),radial-gradient(circle_at_80%_20%,rgba(168,85,247,0.2),transparent_28%)]"></div>
        <div class="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div class="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-violet-100">
              <span class="h-2 w-2 rounded-full bg-violet-300 shadow-[0_0_14px_rgba(196,181,253,0.9)]"></span>
              Command Analytics
            </div>
            <h1 class="text-4xl font-black tracking-tight text-white md:text-5xl">Admin Dashboard</h1>
            <p class="mt-3 max-w-2xl text-sm leading-6 text-slate-400 md:text-base">
              Real-time operational intelligence for cryptographic inventory,
              generation velocity, and security activity.
            </p>
          </div>
          <div class="rounded-2xl border border-emerald-300/20 bg-emerald-400/10 px-4 py-3">
            <p class="text-[10px] uppercase tracking-[0.22em] text-emerald-200/70">System status</p>
            <p class="mt-1 text-sm font-black text-emerald-200">Nominal</p>
          </div>
        </div>
      </header>

      <div
        v-if="statsStore.error"
        role="alert"
        class="rounded-2xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
      >
        {{ statsStore.error }}
      </div>

      <div v-if="statsStore.isLoading" class="rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-sm text-slate-400">
        Loading dashboard telemetry...
      </div>

      <template v-else>
        <section class="grid gap-4 md:grid-cols-2">
          <StatsCard title="Total Keys" :value="statsStore.totalKeys" subtitle="All active keys in vault" accent="cyan" icon="keys" />
          <StatsCard title="Generated Today" :value="statsStore.keysToday" subtitle="UTC day aggregation" accent="violet" icon="activity" />
        </section>

        <section class="grid gap-4 lg:grid-cols-3">
          <div class="lg:col-span-2">
            <ActivityChart :points="statsStore.activityLast7Days" />
          </div>
          <RecentActivity :items="statsStore.recentActivity" />
        </section>
      </template>
    </div>
  </div>
</template>
