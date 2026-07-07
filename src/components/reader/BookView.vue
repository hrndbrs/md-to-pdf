<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from "vue";

import BookProgressBar from "./BookProgressBar.vue";
import { useReaderStore } from "@/stores/reader";
import { useSettingsStore } from "@/stores/settings";
import { useBookPagination } from "@/composables/useBookPagination";
import { useReaderKeyboard } from "@/composables/useReaderKeyboard";
import { useBookmarks } from "@/composables/useBookmarks";
import { snippetAt } from "@/services/anchoring";
import { getTextContent } from "@/services/domText";

const readerStore = useReaderStore();
const settingsStore = useSettingsStore();

const iframeRef = ref<HTMLIFrameElement | null>(null);
const hoverEdge = ref<"left" | "right" | null>(null);

const pagination = useBookPagination(iframeRef);
const { bookmarkAtBlock, toggleBookmark } = useBookmarks();

const currentBlockBookmarked = ref(false);

function refreshRibbon() {
  currentBlockBookmarked.value =
    bookmarkAtBlock(pagination.blockIndexForCurrentPage()) !== undefined;
}

async function onToggleBookmark() {
  const root = pagination.getBookRoot();
  if (!root) return;
  const blockIndex = pagination.blockIndexForCurrentPage();
  const block = root.children[blockIndex] as HTMLElement | undefined;
  const snippet = snippetAt(block ? getTextContent(block) : "", 0, 80);
  await toggleBookmark(blockIndex, snippet);
  refreshRibbon();
}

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
  refreshRibbon();
  const doc = iframeRef.value?.contentDocument;
  doc?.addEventListener("keydown", handleKeydown);
}

const { handleKeydown } = useReaderKeyboard({
  onPrev: pagination.prev,
  onNext: pagination.next,
  onFirst: pagination.first,
  onLast: pagination.last,
  onToggleBookmark: onToggleBookmark,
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

watch(() => readerStore.currentPage, refreshRibbon);

watch(
  () => readerStore.pendingJump,
  (jump) => {
    if (!jump) return;
    if (jump.kind === "block") {
      pagination.goTo(pagination.pageForBlock(jump.value));
    } else {
      pagination.goTo(pagination.pageForTextOffset(jump.value));
    }
    readerStore.clearJump();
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
        class="absolute top-0 right-8 w-8 h-10 z-10 transition-opacity"
        :class="
          currentBlockBookmarked
            ? 'opacity-100'
            : 'opacity-30 hover:opacity-60'
        "
        :title="
          currentBlockBookmarked
            ? 'Remove bookmark (⌘D)'
            : 'Add bookmark (⌘D)'
        "
        aria-label="Toggle bookmark"
        @click="onToggleBookmark"
      >
        <svg viewBox="0 0 24 34" class="w-full h-full">
          <path
            d="M2 0 h20 v32 l-10 -8 -10 8 z"
            :fill="currentBlockBookmarked ? '#e53935' : 'currentColor'"
          />
        </svg>
      </button>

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
