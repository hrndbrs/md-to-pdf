<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

const props = defineProps<{
  query: string;
  matchCount: number;
  activeIndex: number;
}>();

const emit = defineEmits<{
  "update:query": [value: string];
  next: [];
  prev: [];
  close: [];
}>();

const inputRef = ref<HTMLInputElement | null>(null);
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

function onInput(e: Event) {
  const value = (e.target as HTMLInputElement).value;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => emit("update:query", value), 200);
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === "Enter") {
    e.preventDefault();
    if (e.shiftKey) emit("prev");
    else emit("next");
  } else if (e.key === "Escape") {
    emit("close");
  }
  e.stopPropagation();
}

onMounted(() => inputRef.value?.focus());
onBeforeUnmount(() => {
  if (debounceTimer) clearTimeout(debounceTimer);
});
</script>

<template>
  <div
    class="absolute top-2 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 h-10 px-3 bg-surface-container-lowest border border-outline-variant rounded-lg shadow-lg"
  >
    <span class="material-symbols-outlined text-5! text-on-surface-variant"
      >search</span
    >
    <input
      ref="inputRef"
      :value="props.query"
      type="text"
      placeholder="Search in book"
      class="w-56 bg-transparent text-ui-body font-ui-body text-on-surface focus:outline-none"
      @input="onInput"
      @keydown="onKeydown"
    />
    <span
      class="text-ui-label-sm font-ui-label-sm text-on-surface-variant whitespace-nowrap"
    >
      {{
        matchCount > 0
          ? `${activeIndex + 1} of ${matchCount}`
          : query
            ? "0 of 0"
            : ""
      }}
    </span>
    <button
      class="toolbar-nav-btn"
      title="Previous (⇧Enter)"
      @click="emit('prev')"
    >
      <span class="material-symbols-outlined text-5!"
        >keyboard_arrow_up</span
      >
    </button>
    <button class="toolbar-nav-btn" title="Next (Enter)" @click="emit('next')">
      <span class="material-symbols-outlined text-5!"
        >keyboard_arrow_down</span
      >
    </button>
    <button class="toolbar-nav-btn" title="Close (Esc)" @click="emit('close')">
      <span class="material-symbols-outlined text-5!">close</span>
    </button>
  </div>
</template>

<style scoped>
@reference "../../assets/css/main.css";

.toolbar-nav-btn {
  @apply size-6 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-container-highest transition-colors;
}
</style>
