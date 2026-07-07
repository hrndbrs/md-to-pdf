<script setup lang="ts">
import { computed } from "vue";

import { progressPercent } from "@/services/pagination";

const props = defineProps<{
  page: number;
  pageCount: number;
  visiblePages: number;
}>();

const emit = defineEmits<{ seek: [page: number] }>();

const percent = computed(() =>
  progressPercent(props.page, props.pageCount, props.visiblePages),
);

function onInput(e: Event) {
  emit("seek", parseInt((e.target as HTMLInputElement).value, 10));
}
</script>

<template>
  <div class="h-10 flex items-center gap-3 px-6 shrink-0">
    <input
      type="range"
      :min="0"
      :max="Math.max(0, pageCount - 1)"
      :value="page"
      class="flex-1 accent-primary cursor-pointer"
      @input="onInput"
    />
    <span
      class="text-ui-label-sm font-ui-label-sm text-on-surface-variant whitespace-nowrap"
    >
      Page {{ page + 1 }} of {{ pageCount }} • {{ percent }}%
    </span>
  </div>
</template>
