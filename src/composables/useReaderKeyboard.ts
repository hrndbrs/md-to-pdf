import { onMounted, onBeforeUnmount } from "vue";

import { mapArrowKey } from "@/services/pagination";
import { useReaderStore } from "@/stores/reader";
import { useSettingsStore } from "@/stores/settings";

export interface ReaderKeyboardHandlers {
  onPrev: () => void;
  onNext: () => void;
  onFirst: () => void;
  onLast: () => void;
  onToggleBookmark: () => void;
  onOpenBookSearch: () => void;
  onOpenGlobalSearch: () => void;
  onEscape: () => void;
}

export function createReaderKeydownHandler(
  handlers: ReaderKeyboardHandlers,
): (e: KeyboardEvent) => void {
  const readerStore = useReaderStore();
  const settingsStore = useSettingsStore();

  return (e: KeyboardEvent) => {
    if (readerStore.mode !== "reader") return;
    const mod = e.metaKey || e.ctrlKey;

    if (mod && e.shiftKey && e.key.toLowerCase() === "f") {
      e.preventDefault();
      handlers.onOpenGlobalSearch();
    } else if (mod && e.key === "f") {
      e.preventDefault();
      handlers.onOpenBookSearch();
    } else if (mod && e.key === "d") {
      e.preventDefault();
      handlers.onToggleBookmark();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      const action = mapArrowKey(e.key, settingsStore.readerNavDirection);
      if (action === "prev") handlers.onPrev();
      else handlers.onNext();
    } else if (e.key === "PageUp") {
      e.preventDefault();
      handlers.onPrev();
    } else if (e.key === "PageDown") {
      e.preventDefault();
      handlers.onNext();
    } else if (e.key === "Home") {
      e.preventDefault();
      handlers.onFirst();
    } else if (e.key === "End") {
      e.preventDefault();
      handlers.onLast();
    } else if (e.key === "Escape") {
      handlers.onEscape();
    }
  };
}

export function useReaderKeyboard(handlers: ReaderKeyboardHandlers): {
  handleKeydown: (e: KeyboardEvent) => void;
} {
  const handleKeydown = createReaderKeydownHandler(handlers);
  onMounted(() => window.addEventListener("keydown", handleKeydown));
  onBeforeUnmount(() => window.removeEventListener("keydown", handleKeydown));
  return { handleKeydown };
}
