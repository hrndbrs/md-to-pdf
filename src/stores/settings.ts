import { defineStore } from "pinia";
import { ref } from "vue";
import { load } from "@tauri-apps/plugin-store";
import {
  DEFAULT_SETTINGS,
  READER_FONT_SIZE_MIN,
  READER_FONT_SIZE_MAX,
  EXPLORER_WIDTH_MIN,
  EXPLORER_WIDTH_MAX,
  type Theme,
  type PaperSize,
  type ExplorerPosition,
  type ReaderKeyBindings,
} from "@/types/settings";

export const useSettingsStore = defineStore("settings", () => {
  const theme = ref<Theme>(DEFAULT_SETTINGS.theme);
  const editorFontSize = ref(DEFAULT_SETTINGS.editorFontSize);
  const defaultPaperSize = ref<PaperSize>(DEFAULT_SETTINGS.defaultPaperSize);
  const vimMode = ref(DEFAULT_SETTINGS.vimMode);
  const formatOnSave = ref(DEFAULT_SETTINGS.formatOnSave);
  const explorerPosition = ref<ExplorerPosition>(
    DEFAULT_SETTINGS.explorerPosition,
  );
  const readerKeyBindings = ref<ReaderKeyBindings>({
    ...DEFAULT_SETTINGS.readerKeyBindings,
  });
  const readerFontSize = ref(DEFAULT_SETTINGS.readerFontSize);
  const explorerWidth = ref(DEFAULT_SETTINGS.explorerWidth);
  const showDotDirs = ref(DEFAULT_SETTINGS.showDotDirs);

  function setTheme(value: Theme) {
    theme.value = value;
  }
  function setFontSize(value: number) {
    editorFontSize.value = value;
  }
  function setPaperSize(value: PaperSize) {
    defaultPaperSize.value = value;
  }
  function setVimMode(value: boolean) {
    vimMode.value = value;
  }
  function setFormatOnSave(value: boolean) {
    formatOnSave.value = value;
  }
  function setExplorerPosition(value: ExplorerPosition) {
    explorerPosition.value = value;
  }
  function setReaderKeyBinding(action: "prev" | "next", key: string) {
    const other = action === "prev" ? "next" : "prev";
    if (readerKeyBindings.value[other] === key) {
      readerKeyBindings.value = {
        ...readerKeyBindings.value,
        [other]: readerKeyBindings.value[action],
        [action]: key,
      };
    } else {
      readerKeyBindings.value = { ...readerKeyBindings.value, [action]: key };
    }
  }
  function setReaderFontSize(value: number) {
    readerFontSize.value = Math.min(
      READER_FONT_SIZE_MAX,
      Math.max(READER_FONT_SIZE_MIN, value),
    );
  }
  function setExplorerWidth(value: number) {
    explorerWidth.value = Math.min(
      EXPLORER_WIDTH_MAX,
      Math.max(EXPLORER_WIDTH_MIN, value),
    );
  }
  function setShowDotDirs(value: boolean) {
    showDotDirs.value = value;
  }

  async function loadFromPersisted() {
    try {
      const store = await load("settings.json", {
        defaults: {},
        autoSave: true,
      });
      const t = await store.get<Theme>("theme");
      const fs = await store.get<number>("editorFontSize");
      const ps = await store.get<PaperSize>("defaultPaperSize");
      const vm = await store.get<boolean>("vimMode");
      const fos = await store.get<boolean>("formatOnSave");
      const ep = await store.get<ExplorerPosition>("explorerPosition");
      const rkb = await store.get<ReaderKeyBindings>("readerKeyBindings");
      const rfs = await store.get<number>("readerFontSize");
      const ew = await store.get<number>("explorerWidth");
      const sdd = await store.get<boolean>("showDotDirs");
      if (t) theme.value = t;
      if (fs) editorFontSize.value = fs;
      if (ps) defaultPaperSize.value = ps;
      if (vm !== null && vm !== undefined) vimMode.value = vm;
      if (fos !== null && fos !== undefined) formatOnSave.value = fos;
      if (ep) explorerPosition.value = ep;
      if (rkb) readerKeyBindings.value = rkb;
      if (rfs) readerFontSize.value = rfs;
      if (ew) explorerWidth.value = ew;
      if (sdd !== null && sdd !== undefined) showDotDirs.value = sdd;
    } catch {
      // First launch — no stored settings; use defaults
    }
  }

  async function persist() {
    try {
      const store = await load("settings.json", {
        defaults: {},
        autoSave: true,
      });
      await store.set("theme", theme.value);
      await store.set("editorFontSize", editorFontSize.value);
      await store.set("defaultPaperSize", defaultPaperSize.value);
      await store.set("vimMode", vimMode.value);
      await store.set("formatOnSave", formatOnSave.value);
      await store.set("explorerPosition", explorerPosition.value);
      await store.set("readerKeyBindings", readerKeyBindings.value);
      await store.set("readerFontSize", readerFontSize.value);
      await store.set("explorerWidth", explorerWidth.value);
      await store.set("showDotDirs", showDotDirs.value);
    } catch {
      // Non-fatal — settings not persisted but app continues
    }
  }

  return {
    theme,
    editorFontSize,
    defaultPaperSize,
    vimMode,
    formatOnSave,
    explorerPosition,
    readerKeyBindings,
    readerFontSize,
    explorerWidth,
    showDotDirs,
    setTheme,
    setFontSize,
    setPaperSize,
    setVimMode,
    setFormatOnSave,
    setExplorerPosition,
    setReaderKeyBinding,
    setReaderFontSize,
    setExplorerWidth,
    setShowDotDirs,
    loadFromPersisted,
    persist,
  };
});
