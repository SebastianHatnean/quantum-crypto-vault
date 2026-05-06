<script setup lang="ts">
interface Props {
  title: string;
  value: number;
  subtitle?: string;
  accent?: "cyan" | "violet" | "emerald";
  icon?: "keys" | "activity";
}

withDefaults(defineProps<Props>(), {
  accent: "cyan",
  icon: "keys",
});
</script>

<template>
  <article
    class="group relative overflow-hidden rounded-[1.5rem] border border-white/10 bg-slate-950/70 p-5 shadow-2xl shadow-black/20 transition-all hover:-translate-y-0.5 hover:border-cyan-300/20 hover:shadow-cyan-900/30"
  >
    <!-- Top accent bar -->
    <div
      class="absolute inset-x-0 top-0 h-[2px] rounded-t-[1.5rem]"
      :class="{
        'bg-gradient-to-r from-transparent via-cyan-300 to-transparent': accent === 'cyan',
        'bg-gradient-to-r from-transparent via-violet-300 to-transparent': accent === 'violet',
        'bg-gradient-to-r from-transparent via-emerald-300 to-transparent': accent === 'emerald',
      }"
    />
    <!-- Subtle radial glow in card corner -->
    <div
      class="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-20 blur-2xl"
      :class="{
        'bg-cyan-400': accent === 'cyan',
        'bg-violet-400': accent === 'violet',
        'bg-emerald-400': accent === 'emerald',
      }"
    />

    <div class="relative flex items-start justify-between gap-4">
      <div class="min-w-0">
        <p class="text-xs font-bold uppercase tracking-[0.24em] text-slate-500">{{ title }}</p>
        <!-- Large number display -->
        <p
          class="mt-3 font-mono text-5xl font-black tabular-nums"
          :class="{
            'text-cyan-300': accent === 'cyan',
            'text-violet-300': accent === 'violet',
            'text-emerald-300': accent === 'emerald',
          }"
        >{{ value }}</p>
        <p v-if="subtitle" class="mt-2 text-xs text-slate-500">{{ subtitle }}</p>
      </div>

      <!-- Icon badge -->
      <div
        class="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border"
        :class="{
          'border-cyan-300/20 bg-cyan-400/10': accent === 'cyan',
          'border-violet-300/20 bg-violet-400/10': accent === 'violet',
          'border-emerald-300/20 bg-emerald-400/10': accent === 'emerald',
        }"
      >
        <!-- Keys icon -->
        <svg
          v-if="icon === 'keys'"
          width="20" height="20"
          class="h-5 w-5 shrink-0"
          :class="{
            'text-cyan-300': accent === 'cyan',
            'text-violet-300': accent === 'violet',
            'text-emerald-300': accent === 'emerald',
          }"
          viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
        >
          <circle cx="7.5" cy="15.5" r="5.5"/><path d="M21 2l-9.6 9.6"/><path d="M15.5 7.5l3 3L22 7l-3-3"/>
        </svg>
        <!-- Activity icon -->
        <svg
          v-else
          width="20" height="20"
          class="h-5 w-5 shrink-0"
          :class="{
            'text-cyan-300': accent === 'cyan',
            'text-violet-300': accent === 'violet',
            'text-emerald-300': accent === 'emerald',
          }"
          viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
        >
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
        </svg>
      </div>
    </div>

    <!-- LIVE badge -->
    <div class="mt-4 flex items-center justify-between border-t border-white/5 pt-4">
      <div
        class="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em]"
        :class="{
          'border-cyan-300/20 bg-cyan-300/10 text-cyan-200': accent === 'cyan',
          'border-violet-300/20 bg-violet-300/10 text-violet-200': accent === 'violet',
          'border-emerald-300/20 bg-emerald-300/10 text-emerald-200': accent === 'emerald',
        }"
      >
        <span
          class="h-1.5 w-1.5 rounded-full"
          :class="{
            'bg-cyan-300 shadow-[0_0_6px_rgba(103,232,249,0.8)]': accent === 'cyan',
            'bg-violet-300 shadow-[0_0_6px_rgba(196,181,253,0.8)]': accent === 'violet',
            'bg-emerald-300 shadow-[0_0_6px_rgba(110,231,183,0.8)]': accent === 'emerald',
          }"
        ></span>
        Live
      </div>
      <span class="text-[10px] text-slate-600">UTC real-time</span>
    </div>
  </article>
</template>
