import { describe, it, expect } from "vitest";

import {
  buildFileTree,
  filterFileTree,
  collectDirPaths,
} from "@/services/fileTree";
import type { RawDirEntry } from "@/services/fileSystem";

function raw(name: string, children?: RawDirEntry[]): RawDirEntry {
  return {
    name,
    path: `/root/${name}`,
    isDirectory: children !== undefined,
    ...(children !== undefined ? { children } : {}),
  };
}

describe("buildFileTree", () => {
  it("keeps only directories and markdown files", () => {
    const tree = buildFileTree([
      raw("a.md"),
      raw("b.txt"),
      raw("c.markdown"),
      raw("D.MD"),
      raw("sub", [raw("x.js"), raw("y.md")]),
    ]);
    expect(tree.map((n) => n.name)).toEqual([
      "sub",
      "a.md",
      "c.markdown",
      "D.MD",
    ]);
    expect(tree[0].children.map((n) => n.name)).toEqual(["y.md"]);
  });

  it("hides dotfiles and dot-directories", () => {
    const tree = buildFileTree([
      raw(".git", [raw("HEAD.md")]),
      raw(".hidden.md"),
      raw("ok.md"),
    ]);
    expect(tree.map((n) => n.name)).toEqual(["ok.md"]);
  });

  it("sorts directories first, then files, both case-insensitive alphabetical", () => {
    const tree = buildFileTree([
      raw("zebra.md"),
      raw("Apple.md"),
      raw("beta", []),
      raw("Alpha", []),
    ]);
    expect(tree.map((n) => n.name)).toEqual([
      "Alpha",
      "beta",
      "Apple.md",
      "zebra.md",
    ]);
  });

  it("keeps directories with no markdown files", () => {
    const tree = buildFileTree([raw("empty", [raw("code.js")])]);
    expect(tree.map((n) => n.name)).toEqual(["empty"]);
    expect(tree[0].children).toEqual([]);
  });
});

describe("filterFileTree", () => {
  const tree = buildFileTree([
    raw("docs", [raw("guide.md"), raw("api.md")]),
    raw("notes", [raw("todo.md")]),
    raw("readme.md"),
  ]);

  it("returns input unchanged for empty query", () => {
    expect(filterFileTree(tree, "")).toBe(tree);
    expect(filterFileTree(tree, "   ")).toBe(tree);
  });

  it("matches file names case-insensitively and keeps ancestor dirs", () => {
    const filtered = filterFileTree(tree, "GUIDE");
    expect(filtered.map((n) => n.name)).toEqual(["docs"]);
    expect(filtered[0].children.map((n) => n.name)).toEqual(["guide.md"]);
  });

  it("drops directories without matches", () => {
    const filtered = filterFileTree(tree, "todo");
    expect(filtered.map((n) => n.name)).toEqual(["notes"]);
  });

  it("matches top-level files", () => {
    const filtered = filterFileTree(tree, "readme");
    expect(filtered.map((n) => n.name)).toEqual(["readme.md"]);
  });
});

describe("collectDirPaths", () => {
  it("returns all directory paths recursively", () => {
    const tree = buildFileTree([raw("a", [raw("b", [])]), raw("x.md")]);
    expect(collectDirPaths(tree)).toEqual(["/root/a", "/root/b"]);
  });
});
