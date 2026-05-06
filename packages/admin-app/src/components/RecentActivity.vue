<script setup lang="ts">
import type { AuditRecord } from "../types/stats";

interface Props {
  items: AuditRecord[];
}

defineProps<Props>();

const actionConfig: Record<
  AuditRecord["action"],
  { label: string; dot: string; badge: string }
> = {
  KEY_GENERATED: {
    label: "Key generated",
    dot: "bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.8)]",
    badge: "border-emerald-300/25 bg-emerald-400/10 text-emerald-200",
  },
  KEY_DELETED: {
    label: "Key deleted",
    dot: "bg-red-300 shadow-[0_0_8px_rgba(252,165,165,0.8)]",
    badge: "border-red-300/25 bg-red-400/10 text-red-200",
  },
  KEY_VIEWED: {
    label: "Key viewed",
    dot: "bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.8)]",
    badge: "border-cyan-300/25 bg-cyan-400/10 text-cyan-200",
  },
};
</script>

<template>
  <section class="rounded-[1.5rem] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/20">
    <div class="flex items-center justify-between gap-4">
      <div>
        <p class="text-xs font-bold uppercase tracking-[0.24em] text-emerald-300">Security Feed</p>
        <h2 class="mt-1 text-xl font-black text-white">Recent Activity</h2>
      </div>
      <span
        class="flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-bold"
        :class="items.length > 0
          ? 'border-emerald-300/20 bg-emerald-400/10 text-emerald-200'
          : 'border-white/10 bg-white/[0.04] text-slate-400'"
      >
        <span v-if="items.length > 0" class="h-1.5 w-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.8)]"></span>
        {{ items.length }}
      </span>
    </div>

    <ul v-if="items.length" class="mt-5 space-y-2">
      <li
        v-for="item in items"
        :key="item.id"
        class="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 transition-all hover:border-white/20 hover:bg-white/[0.06]"
      >
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <span
              class="h-2 w-2 shrink-0 rounded-full"
              :class="actionConfig[item.action].dot"
            ></span>
            <span
              class="rounded-full border px-2 py-0.5 text-xs font-bold"
              :class="actionConfig[item.action].badge"
            >
              {{ actionConfig[item.action].label }}
            </span>
          </div>
          <span class="shrink-0 font-mono text-[10px] tabular-nums text-slate-500">
            {{ new Date(item.timestamp).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) }}
          </span>
        </div>
        <p class="mt-2 font-mono text-[10px] text-slate-600">
          {{ item.keyId ?? '—' }}
        </p>
      </li>
    </ul>
    <div v-else class="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/[0.025] px-4 py-10 text-center">
      <div class="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]">
        <svg width="20" height="20" class="h-5 w-5 shrink-0 text-slate-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
      </div>
      <p class="text-sm font-semibold text-slate-300">No recent activity</p>
      <p class="mt-1 text-xs text-slate-500">Security events will stream here.</p>
    </div>
  </section>
</template>
