import { describe, it, expect } from "vitest";

import {
  hashContent,
  createTextQuoteAnchor,
  resolveTextQuoteAnchor,
  snippetAt,
} from "@/services/anchoring";

describe("hashContent", () => {
  it("is deterministic", () => {
    expect(hashContent("hello world")).toBe(hashContent("hello world"));
  });

  it("differs for different content", () => {
    expect(hashContent("hello")).not.toBe(hashContent("hello!"));
  });
});

describe("createTextQuoteAnchor", () => {
  it("captures quote and 32 chars of context", () => {
    const text = "a".repeat(50) + "TARGET" + "b".repeat(50);
    const anchor = createTextQuoteAnchor(text, 50, 56);
    expect(anchor.quote).toBe("TARGET");
    expect(anchor.prefix).toBe("a".repeat(32));
    expect(anchor.suffix).toBe("b".repeat(32));
    expect(anchor.approxOffset).toBe(50);
  });

  it("clamps context at text boundaries", () => {
    const anchor = createTextQuoteAnchor("TARGET tail", 0, 6);
    expect(anchor.prefix).toBe("");
    expect(anchor.suffix).toBe(" tail");
  });
});

describe("resolveTextQuoteAnchor", () => {
  it("finds an exact unique quote", () => {
    const text = "the quick brown fox jumps";
    const anchor = createTextQuoteAnchor(text, 4, 9); // "quick"
    expect(resolveTextQuoteAnchor(text, anchor)).toEqual({ start: 4, end: 9 });
  });

  it("survives re-pagination (same text, anchor unchanged)", () => {
    const text = "alpha beta gamma beta delta";
    const anchor = createTextQuoteAnchor(text, 17, 21); // second "beta"
    expect(resolveTextQuoteAnchor(text, anchor)).toEqual({
      start: 17,
      end: 21,
    });
  });

  it("disambiguates duplicates by context", () => {
    const text = "x beta y ... z beta w";
    const anchor = createTextQuoteAnchor(text, 15, 19); // second "beta"
    const resolved = resolveTextQuoteAnchor(text, anchor);
    expect(resolved).toEqual({ start: 15, end: 19 });
  });

  it("re-anchors when text shifted (prefix/suffix still match)", () => {
    const original = "intro. THE QUOTE HERE. outro.";
    const anchor = createTextQuoteAnchor(original, 7, 21);
    const edited = "a new paragraph first. intro. THE QUOTE HERE. outro.";
    const resolved = resolveTextQuoteAnchor(edited, anchor);
    expect(resolved).toEqual({ start: 30, end: 44 });
    expect(edited.slice(resolved!.start, resolved!.end)).toBe(
      "THE QUOTE HERE",
    );
  });

  it("returns null (orphan) when the quote no longer exists", () => {
    const anchor = createTextQuoteAnchor("some old text body", 5, 8); // "old"
    expect(
      resolveTextQuoteAnchor("completely different now", anchor),
    ).toBeNull();
  });

  it("returns null for an empty quote", () => {
    expect(
      resolveTextQuoteAnchor("abc", {
        quote: "",
        prefix: "",
        suffix: "",
        approxOffset: 0,
      }),
    ).toBeNull();
  });
});

describe("snippetAt", () => {
  it("returns a trimmed window around the offset", () => {
    const text = "word ".repeat(50);
    const s = snippetAt(text, 100, 40);
    expect(s.length).toBeLessThanOrEqual(40);
    expect(text).toContain(s);
  });

  it("clamps at text start", () => {
    expect(snippetAt("short text", 0, 80)).toBe("short text");
  });
});
