import { describe, it, expect, vi, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";

import { createReaderKeydownHandler } from "@/composables/useReaderKeyboard";
import { useReaderStore } from "@/stores/reader";
import { useSettingsStore } from "@/stores/settings";

function makeHandlers() {
  return {
    onPrev: vi.fn(),
    onNext: vi.fn(),
    onFirst: vi.fn(),
    onLast: vi.fn(),
    onToggleBookmark: vi.fn(),
    onOpenBookSearch: vi.fn(),
    onOpenGlobalSearch: vi.fn(),
    onEscape: vi.fn(),
  };
}

function key(k: string, opts: Partial<KeyboardEvent> = {}): KeyboardEvent {
  return new KeyboardEvent("keydown", { key: k, ...opts });
}

describe("reader keyboard", () => {
  beforeEach(() => setActivePinia(createPinia()));

  it("ignores everything while in editor mode", () => {
    const handlers = makeHandlers();
    const handle = createReaderKeydownHandler(handlers);
    handle(key("ArrowRight"));
    expect(handlers.onNext).not.toHaveBeenCalled();
  });

  it("maps arrows per default key bindings", () => {
    useReaderStore().setMode("reader");
    const handlers = makeHandlers();
    const handle = createReaderKeydownHandler(handlers);
    handle(key("ArrowRight"));
    handle(key("ArrowLeft"));
    expect(handlers.onNext).toHaveBeenCalledTimes(1);
    expect(handlers.onPrev).toHaveBeenCalledTimes(1);
  });

  it("uses custom key bindings", () => {
    useReaderStore().setMode("reader");
    useSettingsStore().setReaderKeyBinding("prev", "w");
    useSettingsStore().setReaderKeyBinding("next", "e");
    const handlers = makeHandlers();
    const handle = createReaderKeydownHandler(handlers);
    handle(key("w"));
    handle(key("e"));
    expect(handlers.onPrev).toHaveBeenCalledTimes(1);
    expect(handlers.onNext).toHaveBeenCalledTimes(1);
  });

  it("handles PageUp/PageDown/Home/End/Escape", () => {
    useReaderStore().setMode("reader");
    const handlers = makeHandlers();
    const handle = createReaderKeydownHandler(handlers);
    handle(key("PageUp"));
    handle(key("PageDown"));
    handle(key("Home"));
    handle(key("End"));
    handle(key("Escape"));
    expect(handlers.onPrev).toHaveBeenCalledTimes(1);
    expect(handlers.onNext).toHaveBeenCalledTimes(1);
    expect(handlers.onFirst).toHaveBeenCalledTimes(1);
    expect(handlers.onLast).toHaveBeenCalledTimes(1);
    expect(handlers.onEscape).toHaveBeenCalledTimes(1);
  });

  it("handles Cmd/Ctrl+D, Cmd/Ctrl+F, Cmd/Ctrl+Shift+F", () => {
    useReaderStore().setMode("reader");
    const handlers = makeHandlers();
    const handle = createReaderKeydownHandler(handlers);
    handle(key("d", { metaKey: true }));
    handle(key("f", { ctrlKey: true }));
    handle(key("F", { metaKey: true, shiftKey: true }));
    expect(handlers.onToggleBookmark).toHaveBeenCalledTimes(1);
    expect(handlers.onOpenBookSearch).toHaveBeenCalledTimes(1);
    expect(handlers.onOpenGlobalSearch).toHaveBeenCalledTimes(1);
  });
});
