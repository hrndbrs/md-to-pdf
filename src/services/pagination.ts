import type { ReaderNavDirection } from "@/types/settings";

export const READER_PAGE_GAP = 48;
export const READER_SPREAD_MIN_WIDTH = 900;

export interface PageMetrics {
  pageWidth: number;
  stride: number;
  visiblePages: 1 | 2;
}

export function computePageMetrics(
  containerWidth: number,
  gap: number,
  spreadMinWidth: number,
): PageMetrics {
  const visiblePages = containerWidth >= spreadMinWidth ? 2 : 1;
  const pageWidth =
    visiblePages === 2 ? (containerWidth - gap) / 2 : containerWidth;
  return { pageWidth, stride: pageWidth + gap, visiblePages };
}

export function computePageCount(scrollWidth: number, stride: number): number {
  if (stride <= 0) return 1;
  return Math.max(1, Math.ceil(scrollWidth / stride));
}

export function clampPage(
  page: number,
  pageCount: number,
  visiblePages: number,
): number {
  const max = Math.max(0, pageCount - 1);
  const clamped = Math.min(Math.max(0, page), max);
  return clamped - (clamped % visiblePages);
}

export function pageToFraction(page: number, pageCount: number): number {
  if (pageCount <= 1) return 0;
  return page / pageCount;
}

export function fractionToPage(
  fraction: number,
  pageCount: number,
  visiblePages: number,
): number {
  return clampPage(Math.round(fraction * pageCount), pageCount, visiblePages);
}

export function mapArrowKey(
  key: "ArrowLeft" | "ArrowRight",
  direction: ReaderNavDirection,
): "prev" | "next" {
  const standard = key === "ArrowLeft" ? "prev" : "next";
  if (direction === "standard") return standard;
  return standard === "prev" ? "next" : "prev";
}

export function pageForOffsetLeft(offsetLeft: number, stride: number): number {
  if (stride <= 0) return 0;
  // +1 tolerance: column offsets can land a fraction before the page boundary
  return Math.floor((offsetLeft + 1) / stride);
}

export function firstBlockOnPage(
  blockOffsets: number[],
  page: number,
  stride: number,
): number {
  if (blockOffsets.length === 0) return 0;
  const pageStart = page * stride;
  for (let i = 0; i < blockOffsets.length; i++) {
    if (blockOffsets[i] + 1 >= pageStart) return i;
  }
  return blockOffsets.length - 1;
}

export function progressPercent(
  page: number,
  pageCount: number,
  visiblePages: number,
): number {
  if (pageCount <= visiblePages) return 100;
  return Math.min(100, Math.round(((page + visiblePages) / pageCount) * 100));
}
