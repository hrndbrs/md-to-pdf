export type Theme = "light" | "dark";
export type PaperSize = "A4" | "Letter";
export type ExplorerPosition = "left" | "right";

export interface ReaderKeyBindings {
  prev: string;
  next: string;
}

export interface AppSettings {
  theme: Theme;
  editorFontSize: number;
  defaultPaperSize: PaperSize;
  vimMode: boolean;
  formatOnSave: boolean;
  explorerPosition: ExplorerPosition;
  readerKeyBindings: ReaderKeyBindings;
  readerFontSize: number;
  explorerWidth: number;
  showDotDirs: boolean;
}

export const READER_FONT_SIZE_MIN = 12;
export const READER_FONT_SIZE_MAX = 28;
export const EXPLORER_WIDTH_MIN = 180;
export const EXPLORER_WIDTH_MAX = 600;

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "light",
  editorFontSize: 14,
  defaultPaperSize: "A4",
  vimMode: false,
  formatOnSave: false,
  explorerPosition: "left",
  readerKeyBindings: { prev: "ArrowLeft", next: "ArrowRight" },
  readerFontSize: 16,
  explorerWidth: 260,
  showDotDirs: false,
};
