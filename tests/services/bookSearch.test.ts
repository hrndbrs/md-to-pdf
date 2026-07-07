import { describe, it, expect } from "vitest";

import {
  findMatches,
  nextMatchIndex,
  prevMatchIndex,
} from "@/services/bookSearch";

describe("findMatches", () => {
  it("finds case-insensitive matches", () => {
    expect(findMatches("Fox fox FOX", "fox")).toEqual([
      { start: 0, end: 3 },
      { start: 4, end: 7 },
      { start: 8, end: 11 },
    ]);
  });

  it("returns empty for empty or whitespace query", () => {
    expect(findMatches("abc", "")).toEqual([]);
    expect(findMatches("abc", "  ")).toEqual([]);
  });

  it("returns empty when nothing matches", () => {
    expect(findMatches("abc", "xyz")).toEqual([]);
  });

  it("does not overlap matches", () => {
    expect(findMatches("aaaa", "aa")).toEqual([
      { start: 0, end: 2 },
      { start: 2, end: 4 },
    ]);
  });
});

describe("match navigation", () => {
  it("cycles forward", () => {
    expect(nextMatchIndex(0, 3)).toBe(1);
    expect(nextMatchIndex(2, 3)).toBe(0);
  });

  it("cycles backward", () => {
    expect(prevMatchIndex(0, 3)).toBe(2);
    expect(prevMatchIndex(2, 3)).toBe(1);
  });

  it("returns -1 when there are no matches", () => {
    expect(nextMatchIndex(0, 0)).toBe(-1);
    expect(prevMatchIndex(0, 0)).toBe(-1);
  });
});
