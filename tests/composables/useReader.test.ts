import { describe, it, expect, vi, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { open } from "@tauri-apps/plugin-dialog";
import { readDir, readTextFile } from "@tauri-apps/plugin-fs";
import { load } from "@tauri-apps/plugin-store";

import { useReader, collectMarkdownFiles } from "@/composables/useReader";
import { useReaderStore } from "@/stores/reader";
import { searchIndexService } from "@/services/searchIndex";
import { hashContent } from "@/services/anchoring";
import type { FileTreeNode } from "@/types/reader";

function mockPluginStore() {
  const mockStore = {
    get: vi.fn().mockResolvedValue(undefined),
    set: vi.fn().mockResolvedValue(undefined),
    save: vi.fn().mockResolvedValue(undefined),
  };
  vi.mocked(load).mockResolvedValue(mockStore as never);
  return mockStore;
}

describe("useReader", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    searchIndexService.clear();
    mockPluginStore();
  });

  it("openFolder builds tree, sets root, and indexes markdown files", async () => {
    vi.mocked(open).mockResolvedValue("/root");
    vi.mocked(readDir).mockResolvedValue([
      { name: "a.md", isDirectory: false, isFile: true, isSymlink: false },
    ] as never);
    vi.mocked(readTextFile).mockResolvedValue("# hello fox");

    const { openFolder } = useReader();
    await openFolder();

    const store = useReaderStore();
    expect(store.rootDir).toBe("/root");
    expect(store.tree.map((n) => n.name)).toEqual(["a.md"]);
    expect(searchIndexService.query("fox")).toHaveLength(1);
  });

  it("openFolder is a no-op when dialog cancelled", async () => {
    vi.mocked(open).mockResolvedValue(null);
    const { openFolder } = useReader();
    await openFolder();
    expect(useReaderStore().rootDir).toBeNull();
  });

  it("rebuildTree recomputes the tree from cached raw entries without rescanning", async () => {
    vi.mocked(open).mockResolvedValue("/root");
    vi.mocked(readDir).mockImplementation(async (path: string | URL) => {
      if (String(path) === "/root") {
        return [
          { name: ".git", isDirectory: true, isFile: false, isSymlink: false },
        ] as never;
      }
      return [
        { name: "HEAD.md", isDirectory: false, isFile: true, isSymlink: false },
      ] as never;
    });

    const { openFolder, rebuildTree } = useReader();
    await openFolder();

    const store = useReaderStore();
    expect(store.tree).toEqual([]);

    const callsBeforeRebuild = vi.mocked(readDir).mock.calls.length;
    rebuildTree(true);

    expect(store.tree.map((n) => n.name)).toEqual([".git"]);
    expect(vi.mocked(readDir).mock.calls.length).toBe(callsBeforeRebuild);
  });

  it("openBookFile renders content and applies stored reader data", async () => {
    const content = "# Title\n\nBody text";
    vi.mocked(readTextFile).mockResolvedValue(content);
    const mockStore = mockPluginStore();
    mockStore.get.mockResolvedValue({
      contentHash: hashContent(content),
      bookmarks: [{ id: "b1", blockIndex: 0, snippet: "T", createdAt: 1 }],
      annotations: [],
    });

    const { openBookFile } = useReader();
    await openBookFile("/root/a.md");

    const store = useReaderStore();
    expect(store.activeFilePath).toBe("/root/a.md");
    expect(store.renderedHtml).toContain("<h1");
    expect(store.contentHash).toBe(hashContent(content));
    expect(store.bookmarks).toHaveLength(1);
  });

  it("openBookFile reports errors via error system without throwing", async () => {
    vi.mocked(readTextFile).mockRejectedValue(new Error("nope"));
    const { openBookFile } = useReader();
    await expect(openBookFile("/root/missing.md")).resolves.toBeUndefined();
    expect(useReaderStore().activeFilePath).toBeNull();
  });

  it("persistReaderData saves current state under the active path", async () => {
    const content = "# T";
    vi.mocked(readTextFile).mockResolvedValue(content);
    const mockStore = mockPluginStore();

    const { openBookFile, persistReaderData } = useReader();
    await openBookFile("/root/a.md");
    const store = useReaderStore();
    store.addBookmark({ id: "b9", blockIndex: 1, snippet: "x", createdAt: 2 });
    await persistReaderData();

    expect(mockStore.set).toHaveBeenCalledWith(
      "/root/a.md",
      expect.objectContaining({
        contentHash: hashContent(content),
        bookmarks: [expect.objectContaining({ id: "b9" })],
      }),
    );
  });
});

describe("collectMarkdownFiles", () => {
  it("flattens file paths from a tree", () => {
    const tree: FileTreeNode[] = [
      {
        name: "docs",
        path: "/r/docs",
        isDirectory: true,
        children: [
          {
            name: "g.md",
            path: "/r/docs/g.md",
            isDirectory: false,
            children: [],
          },
        ],
      },
      { name: "a.md", path: "/r/a.md", isDirectory: false, children: [] },
    ];
    expect(collectMarkdownFiles(tree)).toEqual(["/r/docs/g.md", "/r/a.md"]);
  });
});
