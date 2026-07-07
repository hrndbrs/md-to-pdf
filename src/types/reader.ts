export type ReaderMode = "editor" | "reader";
export type SidebarTab = "files" | "search" | "bookmarks" | "annotations";
export type AnnotationColor = "yellow" | "blue" | "pink" | "orange";

export const ANNOTATION_COLORS: Record<AnnotationColor, string> = {
  yellow: "rgba(255, 213, 74, 0.45)",
  blue: "rgba(100, 181, 246, 0.45)",
  pink: "rgba(240, 98, 146, 0.45)",
  orange: "rgba(255, 167, 38, 0.45)",
};

export interface FileTreeNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children: FileTreeNode[];
}

export interface Bookmark {
  id: string;
  blockIndex: number;
  snippet: string;
  createdAt: number;
}

export interface Annotation {
  id: string;
  quote: string;
  prefix: string;
  suffix: string;
  approxOffset: number;
  color: AnnotationColor;
  note: string;
  createdAt: number;
}

export interface ReaderFileData {
  contentHash: string;
  bookmarks: Bookmark[];
  annotations: Annotation[];
}

export interface SearchMatch {
  start: number;
  end: number;
}

export interface GlobalSearchMatch {
  line: number;
  snippet: string;
  matchStart: number;
  matchEnd: number;
}

export interface GlobalSearchFileResult {
  path: string;
  name: string;
  relativePath: string;
  matches: GlobalSearchMatch[];
}

/**
 * Jump request resolved by the book view.
 * kind "block": value is a block element index.
 * kind "text": value is a character offset into the rendered text —
 * unless length === -1, in which case value is a fraction (0–1) of the
 * rendered text length.
 */
export interface JumpTarget {
  kind: "block" | "text";
  value: number;
  length?: number;
}
