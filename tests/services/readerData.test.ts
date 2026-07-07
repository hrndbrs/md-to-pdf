import { describe, it, expect, vi, beforeEach } from "vitest";
import { load } from "@tauri-apps/plugin-store";

import { readerDataService } from "@/services/readerData";
import type { ReaderFileData } from "@/types/reader";

const sample: ReaderFileData = {
  contentHash: "abc123",
  bookmarks: [{ id: "b1", blockIndex: 2, snippet: "hello", createdAt: 1 }],
  annotations: [],
};

describe("ReaderDataService", () => {
  let mockStore: {
    get: ReturnType<typeof vi.fn>;
    set: ReturnType<typeof vi.fn>;
    save: ReturnType<typeof vi.fn>;
    entries: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    mockStore = {
      get: vi.fn().mockResolvedValue(undefined),
      set: vi.fn().mockResolvedValue(undefined),
      save: vi.fn().mockResolvedValue(undefined),
      entries: vi.fn().mockResolvedValue([]),
    };
    vi.mocked(load).mockResolvedValue(mockStore as never);
  });

  it("uses reader-data.json", async () => {
    await readerDataService.loadFileData("/notes/a.md");
    expect(load).toHaveBeenCalledWith("reader-data.json", {
      defaults: {},
      autoSave: true,
    });
  });

  it("loadFileData returns stored data keyed by normalized path", async () => {
    mockStore.get.mockResolvedValue(sample);
    const data = await readerDataService.loadFileData("C:\\notes\\a.md");
    expect(mockStore.get).toHaveBeenCalledWith("C:/notes/a.md");
    expect(data).toEqual(sample);
  });

  it("loadFileData returns null when nothing stored", async () => {
    expect(await readerDataService.loadFileData("/notes/a.md")).toBeNull();
  });

  it("loadFileData returns null when the store fails", async () => {
    vi.mocked(load).mockRejectedValue(new Error("io"));
    expect(await readerDataService.loadFileData("/notes/a.md")).toBeNull();
  });

  it("saveFileData writes under the normalized path key", async () => {
    await readerDataService.saveFileData("/notes/a.md", sample);
    expect(mockStore.set).toHaveBeenCalledWith("/notes/a.md", sample);
  });

  it("saveFileData swallows store failures", async () => {
    vi.mocked(load).mockRejectedValue(new Error("io"));
    await expect(
      readerDataService.saveFileData("/notes/a.md", sample),
    ).resolves.toBeUndefined();
  });

  it("loadAllForDir returns entries under the directory prefix keyed by path", async () => {
    const other: ReaderFileData = {
      contentHash: "z",
      bookmarks: [],
      annotations: [],
    };
    mockStore.entries = vi.fn().mockResolvedValue([
      ["/notes/a.md", sample],
      ["/notes/sub/b.md", other],
      ["/elsewhere/c.md", other],
    ]);

    const result = await readerDataService.loadAllForDir("/notes");

    expect(result).toEqual({
      "/notes/a.md": sample,
      "/notes/sub/b.md": other,
    });
  });

  it("loadAllForDir returns empty object when the store fails", async () => {
    vi.mocked(load).mockRejectedValue(new Error("io"));
    expect(await readerDataService.loadAllForDir("/notes")).toEqual({});
  });
});
