import { describe, it, expect, beforeEach, vi } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { load } from "@tauri-apps/plugin-store";
import { useSettingsStore } from "@/stores/settings";
import { DEFAULT_SETTINGS } from "@/types/settings";

describe("SettingsStore", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  it("initializes with default settings", () => {
    const store = useSettingsStore();
    expect(store.theme).toBe(DEFAULT_SETTINGS.theme);
    expect(store.editorFontSize).toBe(DEFAULT_SETTINGS.editorFontSize);
    expect(store.defaultPaperSize).toBe(DEFAULT_SETTINGS.defaultPaperSize);
  });

  it("setTheme updates theme", () => {
    const store = useSettingsStore();
    store.setTheme("dark");
    expect(store.theme).toBe("dark");
  });

  it("setFontSize updates font size", () => {
    const store = useSettingsStore();
    store.setFontSize(18);
    expect(store.editorFontSize).toBe(18);
  });

  it("loadFromPersisted applies stored values", async () => {
    const mockStore = {
      get: vi.fn().mockImplementation(async (key: string) => {
        if (key === "theme") return "dark";
        if (key === "editorFontSize") return 16;
        if (key === "defaultPaperSize") return "Letter";
        return null;
      }),
      set: vi.fn().mockResolvedValue(undefined),
      save: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(load).mockResolvedValue(mockStore as never);

    const store = useSettingsStore();
    await store.loadFromPersisted();

    expect(store.theme).toBe("dark");
    expect(store.editorFontSize).toBe(16);
    expect(store.defaultPaperSize).toBe("Letter");
  });

  it("loadFromPersisted keeps defaults for missing keys", async () => {
    const mockStore = {
      get: vi.fn().mockResolvedValue(null),
      set: vi.fn().mockResolvedValue(undefined),
      save: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(load).mockResolvedValue(mockStore as never);

    const store = useSettingsStore();
    await store.loadFromPersisted();

    expect(store.theme).toBe("light");
  });

  it("initializes vimMode and formatOnSave as false", () => {
    const store = useSettingsStore();
    expect(store.vimMode).toBe(false);
    expect(store.formatOnSave).toBe(false);
  });

  it("setVimMode updates vimMode", () => {
    const store = useSettingsStore();
    store.setVimMode(true);
    expect(store.vimMode).toBe(true);
  });

  it("setFormatOnSave updates formatOnSave", () => {
    const store = useSettingsStore();
    store.setFormatOnSave(true);
    expect(store.formatOnSave).toBe(true);
  });

  it("initializes showDotDirs as false", () => {
    const store = useSettingsStore();
    expect(store.showDotDirs).toBe(false);
  });

  it("setShowDotDirs updates showDotDirs", () => {
    const store = useSettingsStore();
    store.setShowDotDirs(true);
    expect(store.showDotDirs).toBe(true);
  });

  it("loadFromPersisted applies stored vimMode and formatOnSave", async () => {
    const mockStore = {
      get: vi.fn().mockImplementation(async (key: string) => {
        if (key === "vimMode") return true;
        if (key === "formatOnSave") return true;
        return null;
      }),
      set: vi.fn().mockResolvedValue(undefined),
      save: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(load).mockResolvedValue(mockStore as never);

    const store = useSettingsStore();
    await store.loadFromPersisted();

    expect(store.vimMode).toBe(true);
    expect(store.formatOnSave).toBe(true);
  });

  it("loadFromPersisted applies stored showDotDirs", async () => {
    const mockStore = {
      get: vi.fn().mockImplementation(async (key: string) => {
        if (key === "showDotDirs") return true;
        return null;
      }),
      set: vi.fn().mockResolvedValue(undefined),
      save: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(load).mockResolvedValue(mockStore as never);

    const store = useSettingsStore();
    await store.loadFromPersisted();

    expect(store.showDotDirs).toBe(true);
  });

  it("loadFromPersisted applies stored showDotDirs false", async () => {
    const mockStore = {
      get: vi.fn().mockImplementation(async (key: string) => {
        if (key === "showDotDirs") return false;
        return null;
      }),
      set: vi.fn().mockResolvedValue(undefined),
      save: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(load).mockResolvedValue(mockStore as never);

    const store = useSettingsStore();
    store.setShowDotDirs(true);
    await store.loadFromPersisted();

    expect(store.showDotDirs).toBe(false);
  });

  it("persist writes showDotDirs", async () => {
    const mockStore = {
      get: vi.fn().mockResolvedValue(null),
      set: vi.fn().mockResolvedValue(undefined),
      save: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(load).mockResolvedValue(mockStore as never);

    const store = useSettingsStore();
    store.setShowDotDirs(true);
    await store.persist();

    expect(mockStore.set).toHaveBeenCalledWith("showDotDirs", true);
  });
});

describe("reader settings", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  it("initializes reader settings with defaults", () => {
    const store = useSettingsStore();
    expect(store.explorerPosition).toBe("left");
    expect(store.readerKeyBindings).toEqual({
      prev: "ArrowLeft",
      next: "ArrowRight",
    });
    expect(store.readerFontSize).toBe(16);
    expect(store.explorerWidth).toBe(260);
  });

  it("setters update reader settings", () => {
    const store = useSettingsStore();
    store.setExplorerPosition("right");
    store.setReaderKeyBinding("prev", "w");
    store.setReaderFontSize(20);
    store.setExplorerWidth(320);
    expect(store.explorerPosition).toBe("right");
    expect(store.readerKeyBindings).toEqual({ prev: "w", next: "ArrowRight" });
    expect(store.readerFontSize).toBe(20);
    expect(store.explorerWidth).toBe(320);
  });

  it("setReaderKeyBinding swaps keys on conflict", () => {
    const store = useSettingsStore();
    store.setReaderKeyBinding("prev", "w");
    store.setReaderKeyBinding("next", "e");
    expect(store.readerKeyBindings).toEqual({ prev: "w", next: "e" });

    // Rebinding prev to next's current key ("e") should swap them
    store.setReaderKeyBinding("prev", "e");
    expect(store.readerKeyBindings).toEqual({ prev: "e", next: "w" });
  });

  it("setReaderFontSize clamps to 12–28", () => {
    const store = useSettingsStore();
    store.setReaderFontSize(8);
    expect(store.readerFontSize).toBe(12);
    store.setReaderFontSize(40);
    expect(store.readerFontSize).toBe(28);
  });

  it("setExplorerWidth clamps to 180–600", () => {
    const store = useSettingsStore();
    store.setExplorerWidth(50);
    expect(store.explorerWidth).toBe(180);
    store.setExplorerWidth(2000);
    expect(store.explorerWidth).toBe(600);
  });

  it("loadFromPersisted applies stored reader settings", async () => {
    const mockStore = {
      get: vi.fn().mockImplementation(async (key: string) => {
        if (key === "explorerPosition") return "right";
        if (key === "readerKeyBindings") return { prev: "w", next: "e" };
        if (key === "readerFontSize") return 18;
        if (key === "explorerWidth") return 400;
        return null;
      }),
      set: vi.fn().mockResolvedValue(undefined),
      save: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(load).mockResolvedValue(mockStore as never);

    const store = useSettingsStore();
    await store.loadFromPersisted();

    expect(store.explorerPosition).toBe("right");
    expect(store.readerKeyBindings).toEqual({ prev: "w", next: "e" });
    expect(store.readerFontSize).toBe(18);
    expect(store.explorerWidth).toBe(400);
  });

  it("persist writes reader settings", async () => {
    const mockStore = {
      get: vi.fn().mockResolvedValue(null),
      set: vi.fn().mockResolvedValue(undefined),
      save: vi.fn().mockResolvedValue(undefined),
    };
    vi.mocked(load).mockResolvedValue(mockStore as never);

    const store = useSettingsStore();
    store.setExplorerPosition("right");
    await store.persist();

    expect(mockStore.set).toHaveBeenCalledWith("explorerPosition", "right");
    expect(mockStore.set).toHaveBeenCalledWith("readerKeyBindings", {
      prev: "ArrowLeft",
      next: "ArrowRight",
    });
    expect(mockStore.set).toHaveBeenCalledWith("readerFontSize", 16);
    expect(mockStore.set).toHaveBeenCalledWith("explorerWidth", 260);
  });
});
