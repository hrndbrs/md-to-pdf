<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from "vue";

import BookProgressBar from "./BookProgressBar.vue";
import { useReaderStore } from "@/stores/reader";
import { useSettingsStore } from "@/stores/settings";
import { useBookPagination } from "@/composables/useBookPagination";
import { useReaderKeyboard } from "@/composables/useReaderKeyboard";

const readerStore = useReaderStore();
const settingsStore = useSettingsStore();

const iframeRef = ref<HTMLIFrameElement | null>(null);
const hoverEdge = ref<"left" | "right" | null>(null);

const pagination = useBookPagination(iframeRef);

const pageLabels = computed(() => {
  const labels: number[] = [];
  for (let i = 0; i < readerStore.visiblePages; i++) {
    const p = readerStore.currentPage + i + 1;
    if (p <= readerStore.pageCount) labels.push(p);
  }
  return labels;
});

function onSurfaceMouseMove(e: MouseEvent) {
  const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
  const x = e.clientX - rect.left;
  hoverEdge.value = x < 80 ? "left" : x > rect.width - 80 ? "right" : null;
}

function onIframeLoad() {
  pagination.setup();
  const doc = iframeRef.value?.contentDocument;
  doc?.addEventListener("keydown", handleKeydown);
}

const { handleKeydown } = useReaderKeyboard({
  onPrev: pagination.prev,
  onNext: pagination.next,
  onFirst: pagination.first,
  onLast: pagination.last,
  onToggleBookmark: () => {}, // Task 15
  onOpenBookSearch: () => {}, // Task 17
  onOpenGlobalSearch: () => {
    readerStore.setSidebarTab("search");
  },
  onEscape: () => {}, // Task 17
});

watch(
  () => settingsStore.readerFontSize,
  () => {
    pagination.setup();
  },
);

onBeforeUnmount(() => pagination.teardown());
</script>

<template>
  <div class="flex-1 flex flex-col overflow-hidden">
    <div
      class="relative flex-1 overflow-hidden"
      @mousemove="onSurfaceMouseMove"
      @mouseleave="hoverEdge = null"
    >
      <iframe
        ref="iframeRef"
        class="w-full h-full border-none"
        sandbox="allow-same-origin allow-scripts"
        :srcdoc="readerStore.renderedHtml"
        title="Book View"
        @load="onIframeLoad"
      />

      <button
        v-show="hoverEdge === 'left' && readerStore.currentPage > 0"
        class="absolute left-3 top-1/2 -translate-y-1/2 size-10 rounded-full bg-surface-container-highest/90 text-on-surface shadow flex items-center justify-center hover:bg-surface-container-highest transition-colors"
        aria-label="Previous page"
        @click="pagination.prev()"
      >
        <span class="material-symbols-outlined">chevron_left</span>
      </button>
      <button
        v-show="
          hoverEdge === 'right' &&
          readerStore.currentPage + readerStore.visiblePages <
            readerStore.pageCount
        "
        class="absolute right-3 top-1/2 -translate-y-1/2 size-10 rounded-full bg-surface-container-highest/90 text-on-surface shadow flex items-center justify-center hover:bg-surface-container-highest transition-colors"
        aria-label="Next page"
        @click="pagination.next()"
      >
        <span class="material-symbols-outlined">chevron_right</span>
      </button>
    </div>

    <div
      class="h-6 flex items-center justify-around text-ui-label-sm font-ui-label-sm text-on-surface-variant shrink-0"
    >
      <span>{{ pageLabels.join(" | ") }}</span>
    </div>

    <BookProgressBar
      :page="readerStore.currentPage"
      :page-count="readerStore.pageCount"
      :visible-pages="readerStore.visiblePages"
      @seek="pagination.goTo"
    />
  </div>
</template>
