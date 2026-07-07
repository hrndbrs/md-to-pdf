import { useReaderStore } from "@/stores/reader";
import { useReader } from "@/composables/useReader";
import type { Bookmark } from "@/types/reader";

export function useBookmarks() {
  const readerStore = useReaderStore();
  const { persistReaderData } = useReader();

  function bookmarkAtBlock(blockIndex: number): Bookmark | undefined {
    return readerStore.bookmarks.find((b) => b.blockIndex === blockIndex);
  }

  async function toggleBookmark(
    blockIndex: number,
    snippet: string,
  ): Promise<void> {
    const existing = bookmarkAtBlock(blockIndex);
    if (existing) {
      readerStore.removeBookmark(existing.id);
    } else {
      readerStore.addBookmark({
        id: crypto.randomUUID(),
        blockIndex,
        snippet,
        createdAt: Date.now(),
      });
    }
    await persistReaderData();
  }

  return { bookmarkAtBlock, toggleBookmark };
}
