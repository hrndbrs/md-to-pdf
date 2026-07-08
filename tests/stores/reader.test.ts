import { describe, it, expect, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";

import { useReaderStore } from "@/stores/reader";
import type { FileTreeNode } from "@/types/reader";
import type { RawDirEntry } from "@/services/fileSystem";

const tree: FileTreeNode[] = [
  { name: "a.md", path: "/r/a.md", isDirectory: false, children: [] },
];

const rawEntries: RawDirEntry[] = [
  { name: "a.md", path: "/r/a.md", isDirectory: false },
];

describe("ReaderStore", () => {
  beforeEach(() => setActivePinia(createPinia()));

  it("defaults to editor mode and toggles", () => {
    const store = useReaderStore();
    expect(store.mode).toBe("editor");
    store.toggleMode();
    expect(store.mode).toBe("reader");
    store.toggleMode();
    expect(store.mode).toBe("editor");
  });

  it("setRoot stores the tree, raw entries, and resets file state", () => {
    const store = useReaderStore();
    store.openBook("/r/a.md", "# hi", "<html></html>", "h1");
    store.setRoot("/r", rawEntries, tree);
    expect(store.rootDir).toBe("/r");
    expect(store.tree).toEqual(tree);
    expect(store.rawEntries).toEqual(rawEntries);
    expect(store.activeFilePath).toBeNull();
    expect(store.renderedHtml).toBe("");
  });

  it("setTree replaces the tree without touching rootDir or rawEntries", () => {
    const store = useReaderStore();
    store.setRoot("/r", rawEntries, tree);
    store.setTree([]);
    expect(store.tree).toEqual([]);
    expect(store.rootDir).toBe("/r");
    expect(store.rawEntries).toEqual(rawEntries);
  });

  it("toggleDir expands and collapses", () => {
    const store = useReaderStore();
    store.toggleDir("/r/docs");
    expect(store.expandedDirs.has("/r/docs")).toBe(true);
    store.toggleDir("/r/docs");
    expect(store.expandedDirs.has("/r/docs")).toBe(false);
  });

  it("openBook sets file state and resets reading state", () => {
    const store = useReaderStore();
    store.setPage(7);
    store.addBookmark({ id: "b", blockIndex: 0, snippet: "", createdAt: 0 });
    store.openBook("/r/a.md", "# hi", "<html>x</html>", "h1");
    expect(store.activeFilePath).toBe("/r/a.md");
    expect(store.currentPage).toBe(0);
    expect(store.bookmarks).toEqual([]);
    expect(store.pendingJump).toBeNull();
  });

  it("manages bookmarks", () => {
    const store = useReaderStore();
    store.addBookmark({ id: "b1", blockIndex: 1, snippet: "s", createdAt: 1 });
    store.removeBookmark("b1");
    expect(store.bookmarks).toEqual([]);
  });

  it("updates annotations partially", () => {
    const store = useReaderStore();
    store.addAnnotation({
      id: "a1",
      quote: "q",
      prefix: "",
      suffix: "",
      approxOffset: 0,
      color: "yellow",
      note: "",
      createdAt: 1,
    });
    store.updateAnnotation("a1", { color: "blue", note: "hi" });
    expect(store.annotations[0].color).toBe("blue");
    expect(store.annotations[0].note).toBe("hi");
  });

  it("tracks orphaned annotation ids", () => {
    const store = useReaderStore();
    store.setAnnotations(
      [
        {
          id: "a1",
          quote: "q",
          prefix: "",
          suffix: "",
          approxOffset: 0,
          color: "pink",
          note: "",
          createdAt: 1,
        },
      ],
      ["a1"],
    );
    expect(store.orphanedAnnotationIds.has("a1")).toBe(true);
  });

  it("book search state resets on close", () => {
    const store = useReaderStore();
    store.openBookSearch();
    store.setBookSearch("fox", [{ start: 0, end: 3 }]);
    expect(store.activeMatchIndex).toBe(0);
    store.closeBookSearch();
    expect(store.bookSearchOpen).toBe(false);
    expect(store.bookMatches).toEqual([]);
    expect(store.bookSearchQuery).toBe("");
  });

  it("setBookSearch with no matches sets index -1", () => {
    const store = useReaderStore();
    store.setBookSearch("zz", []);
    expect(store.activeMatchIndex).toBe(-1);
  });

  it("stores and clears jump requests", () => {
    const store = useReaderStore();
    store.requestJump({ kind: "block", value: 3 });
    expect(store.pendingJump).toEqual({ kind: "block", value: 3 });
    store.clearJump();
    expect(store.pendingJump).toBeNull();
  });
});
