import { describe, it, expect } from "vitest";

import {
  computePageMetrics,
  computePageCount,
  clampPage,
  pageToFraction,
  fractionToPage,
  mapArrowKey,
  pageForOffsetLeft,
  firstBlockOnPage,
  progressPercent,
} from "@/services/pagination";

describe("computePageMetrics", () => {
  it("uses a single page below the spread threshold", () => {
    const m = computePageMetrics(700, 48, 900);
    expect(m.visiblePages).toBe(1);
    expect(m.pageWidth).toBe(700);
    expect(m.stride).toBe(748);
  });

  it("uses a two-page spread at or above the threshold", () => {
    const m = computePageMetrics(1000, 48, 900);
    expect(m.visiblePages).toBe(2);
    expect(m.pageWidth).toBe(476); // (1000 - 48) / 2
    expect(m.stride).toBe(524);
  });
});

describe("computePageCount", () => {
  it("computes ceil(scrollWidth / stride)", () => {
    expect(computePageCount(5240, 524)).toBe(10);
    expect(computePageCount(5241, 524)).toBe(11);
  });

  it("returns at least 1", () => {
    expect(computePageCount(0, 524)).toBe(1);
    expect(computePageCount(100, 0)).toBe(1);
  });
});

describe("clampPage", () => {
  it("clamps into range", () => {
    expect(clampPage(-3, 10, 1)).toBe(0);
    expect(clampPage(99, 10, 1)).toBe(9);
    expect(clampPage(4, 10, 1)).toBe(4);
  });

  it("snaps to spread boundary when two pages visible", () => {
    expect(clampPage(5, 10, 2)).toBe(4);
    expect(clampPage(99, 10, 2)).toBe(8);
  });
});

describe("position preservation", () => {
  it("round-trips a reading position through a page-count change", () => {
    const fraction = pageToFraction(10, 40);
    const restored = fractionToPage(fraction, 20, 1);
    expect(restored).toBe(5);
  });

  it("fraction is 0 for single-page documents", () => {
    expect(pageToFraction(0, 1)).toBe(0);
    expect(fractionToPage(0, 1, 2)).toBe(0);
  });
});

describe("mapArrowKey", () => {
  it("standard: left=prev right=next", () => {
    expect(mapArrowKey("ArrowLeft", "standard")).toBe("prev");
    expect(mapArrowKey("ArrowRight", "standard")).toBe("next");
  });

  it("inverted: left=next right=prev", () => {
    expect(mapArrowKey("ArrowLeft", "inverted")).toBe("next");
    expect(mapArrowKey("ArrowRight", "inverted")).toBe("prev");
  });
});

describe("page/block resolution", () => {
  it("pageForOffsetLeft maps a column offset to its page", () => {
    expect(pageForOffsetLeft(0, 524)).toBe(0);
    expect(pageForOffsetLeft(524, 524)).toBe(1);
    expect(pageForOffsetLeft(523, 524)).toBe(1); // +1 tolerance snaps to boundary
  });

  it("firstBlockOnPage finds first block starting on the page", () => {
    const offsets = [0, 0, 524, 524, 1048];
    expect(firstBlockOnPage(offsets, 0, 524)).toBe(0);
    expect(firstBlockOnPage(offsets, 1, 524)).toBe(2);
    expect(firstBlockOnPage(offsets, 2, 524)).toBe(4);
  });

  it("firstBlockOnPage falls back to last block past the end", () => {
    expect(firstBlockOnPage([0, 524], 5, 524)).toBe(1);
    expect(firstBlockOnPage([], 0, 524)).toBe(0);
  });
});

describe("progressPercent", () => {
  it("reports 100% on the last spread", () => {
    expect(progressPercent(8, 10, 2)).toBe(100);
  });

  it("reports proportional progress", () => {
    expect(progressPercent(4, 10, 1)).toBe(50);
  });

  it("is 100% when everything fits", () => {
    expect(progressPercent(0, 1, 2)).toBe(100);
  });
});
