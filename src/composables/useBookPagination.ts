import { ref, watch, type Ref } from "vue";

import {
  READER_PAGE_GAP,
  READER_SPREAD_MIN_WIDTH,
  computePageMetrics,
  computePageCount,
  clampPage,
  pageToFraction,
  fractionToPage,
  pageForOffsetLeft,
  firstBlockOnPage,
} from "@/services/pagination";
import { useReaderStore } from "@/stores/reader";
import { useSettingsStore } from "@/stores/settings";

const PAGE_VERTICAL_PADDING = 48;
const PAGE_HORIZONTAL_PADDING = 36;

export function useBookPagination(iframeRef: Ref<HTMLIFrameElement | null>) {
  const readerStore = useReaderStore();
  const settingsStore = useSettingsStore();
  const stride = ref(0);
  let resizeObserver: ResizeObserver | null = null;

  function getDoc(): Document | null {
    return iframeRef.value?.contentDocument ?? null;
  }

  function getBookRoot(): HTMLElement | null {
    return getDoc()?.getElementById("book-root") ?? null;
  }

  function setup(): void {
    const doc = getDoc();
    const iframe = iframeRef.value;
    if (!doc || !iframe) return;

    if (!doc.getElementById("book-root")) {
      const root = doc.createElement("div");
      root.id = "book-root";
      while (doc.body.firstChild) root.appendChild(doc.body.firstChild);
      doc.body.appendChild(root);
    }
    injectStyle();
    repaginate();

    resizeObserver?.disconnect();
    resizeObserver = new ResizeObserver(() => repaginate());
    resizeObserver.observe(iframe);
  }

  function teardown(): void {
    resizeObserver?.disconnect();
    resizeObserver = null;
  }

  function injectStyle(): void {
    const doc = getDoc();
    if (!doc) return;
    let style = doc.getElementById("book-style") as HTMLStyleElement | null;
    if (!style) {
      style = doc.createElement("style");
      style.id = "book-style";
      doc.head.appendChild(style);
    }
    const dark = settingsStore.theme === "dark";
    doc.documentElement.dataset.theme = settingsStore.theme;
    style.textContent = `
      html, body { margin: 0; padding: 0; overflow: hidden; height: 100%; }
      body.markdown-body {
        background: ${dark ? "#1c1b1e" : "#f5f1e8"};
        max-width: none; padding: 0;
      }
      #book-root {
        box-sizing: border-box;
        height: calc(100vh - ${PAGE_VERTICAL_PADDING}px);
        margin: ${PAGE_VERTICAL_PADDING / 2}px 0;
        padding-inline: ${PAGE_HORIZONTAL_PADDING}px;
        column-gap: ${READER_PAGE_GAP}px;
        column-fill: auto;
        font-family: Georgia, "Times New Roman", serif;
        font-size: ${settingsStore.readerFontSize}px;
        line-height: 1.7;
        transition: transform 120ms ease-out;
      }
      #book-root img, #book-root table, #book-root pre {
        max-width: 100%;
        break-inside: avoid;
      }
      #book-root pre { overflow-x: auto; white-space: pre-wrap; }
      mark.book-annotation { color: inherit; padding: 0; border-radius: 2px; cursor: pointer; }
      mark.book-annotation[data-has-note="true"] {
        border-bottom: 2px dotted ${dark ? "#aaa" : "#666"};
      }
      mark.book-search-match { background: ${dark ? "#4a4a20" : "#e8e4a0"}; color: inherit; }
      mark.book-search-match.active { background: ${dark ? "#7a7a20" : "#ffd54a"}; outline: 2px solid ${dark ? "#ffd54a" : "#b8860b"}; }
    `;
  }

  function repaginate(): void {
    const iframe = iframeRef.value;
    const root = getBookRoot();
    if (!iframe || !root) return;

    const containerWidth = iframe.clientWidth;
    const metrics = computePageMetrics(
      containerWidth,
      READER_PAGE_GAP,
      READER_SPREAD_MIN_WIDTH,
    );
    const previousFraction = pageToFraction(
      readerStore.currentPage,
      readerStore.pageCount,
    );

    root.style.columnWidth = `${metrics.pageWidth - PAGE_HORIZONTAL_PADDING}px`;
    root.style.width = `${containerWidth}px`;
    stride.value = metrics.stride;

    const pageCount = computePageCount(root.scrollWidth, metrics.stride);
    readerStore.setPagination(pageCount, metrics.visiblePages);

    const restored = fractionToPage(
      previousFraction,
      pageCount,
      metrics.visiblePages,
    );
    applyPage(restored);
  }

  function applyPage(page: number): void {
    const root = getBookRoot();
    if (!root) return;
    const clamped = clampPage(
      page,
      readerStore.pageCount,
      readerStore.visiblePages,
    );
    readerStore.setPage(clamped);
    root.style.transform = `translateX(-${clamped * (stride.value - PAGE_HORIZONTAL_PADDING)}px)`;
  }

  function goTo(page: number): void {
    applyPage(page);
  }
  function next(): void {
    applyPage(readerStore.currentPage + readerStore.visiblePages);
  }
  function prev(): void {
    applyPage(readerStore.currentPage - readerStore.visiblePages);
  }
  function first(): void {
    applyPage(0);
  }
  function last(): void {
    applyPage(readerStore.pageCount - 1);
  }

  function pageForBlock(blockIndex: number): number {
    const root = getBookRoot();
    if (!root) return 0;
    const el = root.children[Math.min(blockIndex, root.children.length - 1)] as
      | HTMLElement
      | undefined;
    if (!el) return 0;
    return pageForOffsetLeft(el.offsetLeft, stride.value);
  }

  function pageForTextOffset(start: number): number {
    const root = getBookRoot();
    if (!root) return 0;
    let acc = 0;
    for (const child of Array.from(root.children) as HTMLElement[]) {
      acc += child.textContent?.length ?? 0;
      if (acc > start) return pageForOffsetLeft(child.offsetLeft, stride.value);
    }
    return readerStore.pageCount - 1;
  }

  function blockIndexForCurrentPage(): number {
    const root = getBookRoot();
    if (!root) return 0;
    const offsets = (Array.from(root.children) as HTMLElement[]).map(
      (el) => el.offsetLeft,
    );
    return firstBlockOnPage(offsets, readerStore.currentPage, stride.value);
  }

  return {
    setup,
    teardown,
    goTo,
    next,
    prev,
    first,
    last,
    repaginate,
    pageForBlock,
    pageForTextOffset,
    blockIndexForCurrentPage,
    getBookRoot,
  };
}
