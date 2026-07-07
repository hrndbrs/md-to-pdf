import { describe, it, expect, beforeEach } from "vitest";

import { SearchIndexService } from "@/services/searchIndex";

let service: SearchIndexService;

beforeEach(() => {
  service = new SearchIndexService();
  service.build("/root", [
    { path: "/root/a.md", content: "# Title\nquick brown fox\nanother line" },
    { path: "/root/docs/b.md", content: "the Fox jumps\nfox again fox" },
    { path: "/root/c.md", content: "nothing relevant here" },
  ]);
});

describe("SearchIndexService", () => {
  it("groups case-insensitive matches by file", () => {
    const results = service.query("fox");
    expect(results.map((r) => r.path)).toEqual([
      "/root/a.md",
      "/root/docs/b.md",
    ]);
  });

  it("reports name and relative path", () => {
    const results = service.query("fox");
    const b = results.find((r) => r.path === "/root/docs/b.md")!;
    expect(b.name).toBe("b.md");
    expect(b.relativePath).toBe("docs/b.md");
  });

  it("reports 1-based line numbers and multiple matches per file", () => {
    const results = service.query("fox");
    const b = results.find((r) => r.path === "/root/docs/b.md")!;
    expect(b.matches.map((m) => m.line)).toEqual([1, 2, 2]);
  });

  it("provides snippets with match offsets", () => {
    const results = service.query("brown");
    const m = results[0].matches[0];
    expect(m.snippet).toBe("quick brown fox");
    expect(m.snippet.slice(m.matchStart, m.matchEnd)).toBe("brown");
  });

  it("matches substrings of indexed tokens", () => {
    const results = service.query("jump");
    expect(results).toHaveLength(1);
    expect(results[0].path).toBe("/root/docs/b.md");
  });

  it("returns empty for empty or 1-char query", () => {
    expect(service.query("")).toEqual([]);
    expect(service.query("f")).toEqual([]);
  });

  it("clear() empties the index", () => {
    service.clear();
    expect(service.query("fox")).toEqual([]);
  });

  it("rebuild replaces previous index", () => {
    service.build("/other", [{ path: "/other/x.md", content: "fresh fox" }]);
    const results = service.query("fox");
    expect(results.map((r) => r.path)).toEqual(["/other/x.md"]);
  });
});
