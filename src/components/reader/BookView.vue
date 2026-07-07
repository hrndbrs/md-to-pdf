<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from "vue";

import BookProgressBar from "./BookProgressBar.vue";
import AnnotationPopover from "./AnnotationPopover.vue";
import BookSearchBar from "./BookSearchBar.vue";
import { useReaderStore } from "@/stores/reader";
import { useSettingsStore } from "@/stores/settings";
import { useBookPagination } from "@/composables/useBookPagination";
import { useReaderKeyboard } from "@/composables/useReaderKeyboard";
import { useBookmarks } from "@/composables/useBookmarks";
import { useAnnotations } from "@/composables/useAnnotations";
import { snippetAt } from "@/services/anchoring";
import {
  getTextContent,
  wrapRangeWithMark,
  unwrapMarks,
} from "@/services/domText";
import {
  findMatches,
  nextMatchIndex,
  prevMatchIndex,
} from "@/services/bookSearch";
import {
  ANNOTATION_COLORS,
  type AnnotationColor,
  type JumpTarget,
} from "@/types/reader";

const readerStore = useReaderStore();
const settingsStore = useSettingsStore();

const iframeRef = ref<HTMLIFrameElement | null>(null);
const hoverEdge = ref<"left" | "right" | null>(null);

const pagination = useBookPagination(iframeRef);
const { bookmarkAtBlock, toggleBookmark } = useBookmarks();
const { createAnnotation, editAnnotation, deleteAnnotation, resolveAll } =
  useAnnotations();

interface PopoverState {
  x: number;
  y: number;
  editing: boolean;
  annotationId: string | null;
  selStart: number;
  selEnd: number;
  color?: AnnotationColor;
  note?: string;
}
const popover = ref<PopoverState | null>(null);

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

function paintAnnotations() {
  const root = pagination.getBookRoot();
  if (!root) return;
  unwrapMarks(root, "book-annotation");
  const text = getTextContent(root);
  const resolved = resolveAll(text);
  for (const annotation of readerStore.annotations) {
    const match = resolved.get(annotation.id);
    if (!match) continue;
    const marks = wrapRangeWithMark(
      root,
      match.start,
      match.end,
      "book-annotation",
      {
        annotationId: annotation.id,
        hasNote: String(annotation.note.length > 0),
      },
      ANNOTATION_COLORS[annotation.color],
    );
    for (const mark of marks) {
      mark.addEventListener("click", (e) => {
        e.stopPropagation();
        openEditPopover(annotation.id, e as MouseEvent);
      });
    }
  }
  pagination.repaginate(); // wrapping can shift layout slightly
}

function selectionOffsets(): { start: number; end: number } | null {
  const doc = iframeRef.value?.contentDocument;
  const root = pagination.getBookRoot();
  if (!doc || !root) return null;
  const sel = doc.getSelection();
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  const pre = doc.createRange();
  pre.selectNodeContents(root);
  pre.setEnd(range.startContainer, range.startOffset);
  const start = pre.toString().length;
  const length = range.toString().length;
  if (length === 0) return null;
  return { start, end: start + length };
}

function onBookMouseUp(e: MouseEvent) {
  const offsets = selectionOffsets();
  if (!offsets) return;
  // The iframe fills its `relative` container exactly, so its own
  // clientX/Y already are container-relative coordinates.
  const iframeRect = iframeRef.value!.getBoundingClientRect();
  popover.value = {
    x: Math.min(e.clientX, iframeRect.width - 280),
    y: e.clientY + 12,
    editing: false,
    annotationId: null,
    selStart: offsets.start,
    selEnd: offsets.end,
  };
}

function openEditPopover(id: string, e: MouseEvent) {
  const annotation = readerStore.annotations.find((a) => a.id === id);
  if (!annotation) return;
  const iframeRect = iframeRef.value!.getBoundingClientRect();
  popover.value = {
    x: Math.min(e.clientX, iframeRect.width - 280),
    y: e.clientY + 12,
    editing: true,
    annotationId: id,
    selStart: 0,
    selEnd: 0,
    color: annotation.color,
    note: annotation.note,
  };
}

async function onPopoverConfirm(color: AnnotationColor, note: string) {
  const root = pagination.getBookRoot();
  if (!root || !popover.value) return;
  if (popover.value.editing && popover.value.annotationId) {
    await editAnnotation(popover.value.annotationId, { color, note });
  } else {
    const text = getTextContent(root);
    await createAnnotation(
      text,
      popover.value.selStart,
      popover.value.selEnd,
      color,
      note,
    );
  }
  popover.value = null;
  paintAnnotations();
}

async function onPopoverDelete() {
  if (popover.value?.annotationId) {
    await deleteAnnotation(popover.value.annotationId);
  }
  popover.value = null;
  paintAnnotations();
}

function paintSearchMatches() {
  const root = pagination.getBookRoot();
  if (!root) return;
  unwrapMarks(root, "book-search-match");
  const text = getTextContent(root);
  const matches = findMatches(text, readerStore.bookSearchQuery);
  readerStore.setBookSearch(readerStore.bookSearchQuery, matches);
  matches.forEach((match, i) => {
    wrapRangeWithMark(root, match.start, match.end, "book-search-match", {
      matchIndex: String(i),
    });
  });
  highlightActiveMatch();
}

function highlightActiveMatch() {
  const root = pagination.getBookRoot();
  if (!root) return;
  const marks = root.querySelectorAll("mark.book-search-match");
  marks.forEach((m) => m.classList.remove("active"));
  const index = readerStore.activeMatchIndex;
  if (index < 0) return;
  const active = Array.from(marks).filter(
    (m) => (m as HTMLElement).dataset.matchIndex === String(index),
  ) as HTMLElement[];
  for (const m of active) m.classList.add("active");
  const match = readerStore.bookMatches[index];
  if (match) {
    pagination.goTo(pagination.pageForTextOffset(match.start));
  }
}

function onSearchQuery(query: string) {
  readerStore.setBookSearch(query, []);
  paintSearchMatches();
}

function onSearchNext() {
  const next = nextMatchIndex(
    readerStore.activeMatchIndex,
    readerStore.bookMatches.length,
  );
  readerStore.setActiveMatchIndex(next);
  highlightActiveMatch();
}

function onSearchPrev() {
  const prev = prevMatchIndex(
    readerStore.activeMatchIndex,
    readerStore.bookMatches.length,
  );
  readerStore.setActiveMatchIndex(prev);
  highlightActiveMatch();
}

function onSearchClose() {
  readerStore.closeBookSearch();
  const root = pagination.getBookRoot();
  if (root) unwrapMarks(root, "book-search-match");
}

function executeJump(jump: JumpTarget) {
  if (jump.kind === "block") {
    pagination.goTo(pagination.pageForBlock(jump.value));
    return;
  }
  const root = pagination.getBookRoot();
  const textLength = root ? getTextContent(root).length : 0;
  const offset =
    jump.length === -1 ? Math.floor(jump.value * textLength) : jump.value;

  if (readerStore.bookMatches.length > 0) {
    let nearest = 0;
    let bestDist = Infinity;
    readerStore.bookMatches.forEach((m, i) => {
      const d = Math.abs(m.start - offset);
      if (d < bestDist) {
        bestDist = d;
        nearest = i;
      }
    });
    readerStore.setActiveMatchIndex(nearest);
    highlightActiveMatch();
  } else {
    pagination.goTo(pagination.pageForTextOffset(offset));
  }
}

function onIframeLoad() {
  pagination.setup();
  refreshRibbon();
  const doc = iframeRef.value?.contentDocument;
  doc?.addEventListener("keydown", handleKeydown);
  doc?.addEventListener("mouseup", onBookMouseUp);
  paintAnnotations();
  if (readerStore.bookSearchQuery) paintSearchMatches();
  if (readerStore.pendingJump) {
    executeJump(readerStore.pendingJump);
    readerStore.clearJump();
  }
}

const { handleKeydown } = useReaderKeyboard({
  onPrev: pagination.prev,
  onNext: pagination.next,
  onFirst: pagination.first,
  onLast: pagination.last,
  onToggleBookmark: onToggleBookmark,
  onOpenBookSearch: () => readerStore.openBookSearch(),
  onOpenGlobalSearch: () => {
    readerStore.setSidebarTab("search");
  },
  onEscape: () => {
    if (readerStore.bookSearchOpen) onSearchClose();
  },
});

watch(
  () => settingsStore.readerFontSize,
  () => {
    pagination.setup();
  },
);

watch(
  () => settingsStore.theme,
  () => {
    pagination.setup();
  },
);

watch(() => readerStore.currentPage, refreshRibbon);

watch(
  () => readerStore.pendingJump,
  (jump) => {
    if (!jump) return;
    executeJump(jump);
    readerStore.clearJump();
  },
);

watch(
  () => readerStore.bookSearchQuery,
  (q, old) => {
    if (q !== old) paintSearchMatches();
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
          currentBlockBookmarked ? 'opacity-100' : 'opacity-30 hover:opacity-60'
        "
        :title="
          currentBlockBookmarked ? 'Remove bookmark (⌘D)' : 'Add bookmark (⌘D)'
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

      <BookSearchBar
        v-if="readerStore.bookSearchOpen"
        :query="readerStore.bookSearchQuery"
        :match-count="readerStore.bookMatches.length"
        :active-index="readerStore.activeMatchIndex"
        @update:query="onSearchQuery"
        @next="onSearchNext"
        @prev="onSearchPrev"
        @close="onSearchClose"
      />

      <AnnotationPopover
        v-if="popover"
        :x="popover.x"
        :y="popover.y"
        :initial-color="popover.color"
        :initial-note="popover.note"
        :editing="popover.editing"
        @confirm="onPopoverConfirm"
        @delete="onPopoverDelete"
        @close="popover = null"
      />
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
