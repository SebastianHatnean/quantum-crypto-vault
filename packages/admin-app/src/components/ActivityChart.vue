<script setup lang="ts">
import { computed } from "vue";
import type { ActivityPoint } from "../types/stats";

interface Props {
  points: ActivityPoint[];
}

const props = defineProps<Props>();

const maxCount = computed(() =>
  props.points.reduce((max, point) => Math.max(max, point.count), 1),
);
</script>

<template>
  <section class="rounded-[1.5rem] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/20">
    <div class="flex items-center justify-between gap-4">
      <div>
        <p class="text-xs font-bold uppercase tracking-[0.24em] text-cyan-300">Telemetry</p>
        <h2 class="mt-1 text-xl font-black text-white">Activity Pulse</h2>
      </div>
      <span class="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold text-slate-400">
        Last 7 days
      </span>
    </div>

    <div class="mt-6 grid grid-cols-7 gap-2 md:gap-3">
      <div
        v-for="point in points"
        :key="point.date"
        class="flex flex-col items-center justify-end gap-2 rounded-2xl border border-white/5 bg-white/[0.03] p-2"
      >
        <div class="flex h-40 w-full items-end justify-center">
          <div
            class="w-full rounded-full bg-gradient-to-t from-cyan-500 to-cyan-200 shadow-[0_0_18px_rgba(34,211,238,0.28)] transition-all"
            :style="{ height: `${Math.max(8, (point.count / maxCount) * 100)}%` }"
          />
        </div>
        <span class="text-[10px] font-semibold text-slate-500">
          {{ new Date(point.date).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit" }) }}
        </span>
        <span class="text-xs font-black text-slate-200">{{ point.count }}</span>
      </div>
    </div>
  </section>
</template>
