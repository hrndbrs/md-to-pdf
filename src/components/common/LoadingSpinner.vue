<script setup lang="ts">
const { overlay = false } = defineProps<{ overlay?: boolean }>();
</script>

<template>
  <div
    class="flex items-center justify-center"
    :class="overlay ? 'fixed inset-0 z-50 bg-black/60 p-4' : 'flex-1 h-full bg-surface'"
  >
    <span
      class="material-symbols-outlined animate-spin text-on-surface-variant"
      :class="overlay ? 'text-5xl text-on-primary-container' : 'text-4xl'"
      aria-label="Loading"
      >progress_activity</span
    >
  </div>
</template>
