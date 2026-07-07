import { describe, it, expect, vi, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { load } from "@tauri-apps/plugin-store";

import { useBookmarks } from "@/composables/useBookmarks";
import { useReaderStore } from "@/stores/reader";

describe("useBookmarks", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.mocked(load).mockResolvedValue({
      get: vi.fn().mockResolvedValue(undefined),
      set: vi.fn().mockResolvedValue(undefined),
      save: vi.fn().mockResolvedValue(undefined),
    } as never);
    const store = useReaderStore();
    store.openBook("/r/a.md", "# hi", "<html></html>", "h1");
  });

  it("toggleBookmark adds a bookmark at a block", async () => {
    const { toggleBookmark, bookmarkAtBlock } = useBookmarks();
    await toggleBookmark(3, "some text");
    const store = useReaderStore();
    expect(store.bookmarks).toHaveLength(1);
    expect(store.bookmarks[0].blockIndex).toBe(3);
    expect(store.bookmarks[0].snippet).toBe("some text");
    expect(bookmarkAtBlock(3)).toBeDefined();
  });

  it("toggleBookmark removes an existing bookmark at the same block", async () => {
    const { toggleBookmark } = useBookmarks();
    await toggleBookmark(3, "s");
    await toggleBookmark(3, "s");
    expect(useReaderStore().bookmarks).toHaveLength(0);
  });

  it("bookmarkAtBlock returns undefined for unbookmarked block", () => {
    const { bookmarkAtBlock } = useBookmarks();
    expect(bookmarkAtBlock(9)).toBeUndefined();
  });
});
