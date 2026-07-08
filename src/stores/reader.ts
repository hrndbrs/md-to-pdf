import { defineStore } from "pinia";
import { ref } from "vue";

import type {
  Annotation,
  Bookmark,
  FileTreeNode,
  JumpTarget,
  ReaderMode,
  SearchMatch,
  SidebarTab,
} from "@/types/reader";
import type { RawDirEntry } from "@/services/fileSystem";

export const useReaderStore = defineStore("reader", () => {
  const mode = ref<ReaderMode>("editor");
  const rootDir = ref<string | null>(null);
  const tree = ref<FileTreeNode[]>([]);
  const rawEntries = ref<RawDirEntry[]>([]);
  const expandedDirs = ref(new Set<string>());
  const treeFilter = ref("");
  const sidebarTab = ref<SidebarTab>("files");

  const activeFilePath = ref<string | null>(null);
  const activeFileContent = ref("");
  const renderedHtml = ref("");
  const contentHash = ref("");

  const currentPage = ref(0);
  const pageCount = ref(1);
  const visiblePages = ref(1);

  const bookmarks = ref<Bookmark[]>([]);
  const annotations = ref<Annotation[]>([]);
  const orphanedAnnotationIds = ref(new Set<string>());

  const bookSearchOpen = ref(false);
  const bookSearchQuery = ref("");
  const bookMatches = ref<SearchMatch[]>([]);
  const activeMatchIndex = ref(-1);

  const pendingJump = ref<JumpTarget | null>(null);

  function setMode(value: ReaderMode) {
    mode.value = value;
  }
  function toggleMode() {
    mode.value = mode.value === "editor" ? "reader" : "editor";
  }

  function setRoot(dir: string, entries: RawDirEntry[], nodes: FileTreeNode[]) {
    rootDir.value = dir;
    rawEntries.value = entries;
    tree.value = nodes;
    expandedDirs.value = new Set();
    treeFilter.value = "";
    activeFilePath.value = null;
    activeFileContent.value = "";
    renderedHtml.value = "";
    contentHash.value = "";
    bookmarks.value = [];
    annotations.value = [];
    orphanedAnnotationIds.value = new Set();
    closeBookSearch();
    pendingJump.value = null;
  }

  function setTree(nodes: FileTreeNode[]) {
    tree.value = nodes;
  }

  function toggleDir(path: string) {
    const next = new Set(expandedDirs.value);
    if (next.has(path)) next.delete(path);
    else next.add(path);
    expandedDirs.value = next;
  }

  function expandDirs(paths: string[]) {
    const next = new Set(expandedDirs.value);
    for (const p of paths) next.add(p);
    expandedDirs.value = next;
  }

  function setTreeFilter(value: string) {
    treeFilter.value = value;
  }

  function setSidebarTab(tab: SidebarTab) {
    sidebarTab.value = tab;
  }

  function openBook(path: string, content: string, html: string, hash: string) {
    activeFilePath.value = path;
    activeFileContent.value = content;
    renderedHtml.value = html;
    contentHash.value = hash;
    currentPage.value = 0;
    pageCount.value = 1;
    bookmarks.value = [];
    annotations.value = [];
    orphanedAnnotationIds.value = new Set();
    closeBookSearch();
    pendingJump.value = null;
  }

  function setPage(page: number) {
    currentPage.value = page;
  }

  function setPagination(count: number, visible: number) {
    pageCount.value = count;
    visiblePages.value = visible;
  }

  function setBookmarks(list: Bookmark[]) {
    bookmarks.value = list;
  }
  function addBookmark(bookmark: Bookmark) {
    bookmarks.value = [...bookmarks.value, bookmark];
  }
  function removeBookmark(id: string) {
    bookmarks.value = bookmarks.value.filter((b) => b.id !== id);
  }

  function setAnnotations(list: Annotation[], orphanedIds: string[]) {
    annotations.value = list;
    orphanedAnnotationIds.value = new Set(orphanedIds);
  }
  function addAnnotation(annotation: Annotation) {
    annotations.value = [...annotations.value, annotation];
  }
  function updateAnnotation(
    id: string,
    patch: Partial<Pick<Annotation, "color" | "note">>,
  ) {
    annotations.value = annotations.value.map((a) =>
      a.id === id ? { ...a, ...patch } : a,
    );
  }
  function removeAnnotation(id: string) {
    annotations.value = annotations.value.filter((a) => a.id !== id);
    const next = new Set(orphanedAnnotationIds.value);
    next.delete(id);
    orphanedAnnotationIds.value = next;
  }

  function openBookSearch() {
    bookSearchOpen.value = true;
  }
  function closeBookSearch() {
    bookSearchOpen.value = false;
    bookSearchQuery.value = "";
    bookMatches.value = [];
    activeMatchIndex.value = -1;
  }
  function setBookSearch(query: string, matches: SearchMatch[]) {
    bookSearchQuery.value = query;
    bookMatches.value = matches;
    activeMatchIndex.value = matches.length > 0 ? 0 : -1;
  }
  function setActiveMatchIndex(index: number) {
    activeMatchIndex.value = index;
  }

  function requestJump(target: JumpTarget) {
    pendingJump.value = target;
  }
  function clearJump() {
    pendingJump.value = null;
  }

  return {
    mode,
    rootDir,
    tree,
    rawEntries,
    expandedDirs,
    treeFilter,
    sidebarTab,
    activeFilePath,
    activeFileContent,
    renderedHtml,
    contentHash,
    currentPage,
    pageCount,
    visiblePages,
    bookmarks,
    annotations,
    orphanedAnnotationIds,
    bookSearchOpen,
    bookSearchQuery,
    bookMatches,
    activeMatchIndex,
    pendingJump,
    setMode,
    toggleMode,
    setRoot,
    setTree,
    toggleDir,
    expandDirs,
    setTreeFilter,
    setSidebarTab,
    openBook,
    setPage,
    setPagination,
    setBookmarks,
    addBookmark,
    removeBookmark,
    setAnnotations,
    addAnnotation,
    updateAnnotation,
    removeAnnotation,
    openBookSearch,
    closeBookSearch,
    setBookSearch,
    setActiveMatchIndex,
    requestJump,
    clearJump,
  };
});
