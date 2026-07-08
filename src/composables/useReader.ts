import { fileSystemService } from "@/services/fileSystem";
import { buildFileTree } from "@/services/fileTree";
import { markdownService } from "@/services/markdown";
import { hashContent } from "@/services/anchoring";
import { searchIndexService } from "@/services/searchIndex";
import { readerDataService } from "@/services/readerData";
import { useReaderStore } from "@/stores/reader";
import { useSettingsStore } from "@/stores/settings";
import { useAppErrors } from "@/composables/useAppErrors";
import type { FileTreeNode } from "@/types/reader";

export function collectMarkdownFiles(nodes: FileTreeNode[]): string[] {
  const out: string[] = [];
  for (const node of nodes) {
    if (node.isDirectory) out.push(...collectMarkdownFiles(node.children));
    else out.push(node.path);
  }
  return out;
}

export function useReader() {
  const readerStore = useReaderStore();
  const settingsStore = useSettingsStore();
  const { addError } = useAppErrors();

  async function openFolder(): Promise<void> {
    const dir = await fileSystemService.showOpenFolderDialog();
    if (!dir) return;
    try {
      const normalized = dir.replace(/\\/g, "/");
      const entries = await fileSystemService.readDirRecursive(normalized);
      const tree = buildFileTree(entries, settingsStore.showDotDirs);
      readerStore.setRoot(normalized, entries, tree);
      await buildSearchIndex(normalized, tree);
    } catch (err) {
      addError(
        `Failed to open folder: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  function rebuildTree(showDotDirs: boolean): void {
    if (!readerStore.rootDir) return;
    readerStore.setTree(buildFileTree(readerStore.rawEntries, showDotDirs));
  }

  async function buildSearchIndex(
    rootDir: string,
    tree: FileTreeNode[],
  ): Promise<void> {
    const paths = collectMarkdownFiles(tree);
    const files: Array<{ path: string; content: string }> = [];
    for (const path of paths) {
      try {
        files.push({ path, content: await fileSystemService.readFile(path) });
      } catch {
        // Unreadable file — skip from the index, tree still shows it
      }
    }
    searchIndexService.build(rootDir, files);
  }

  async function openBookFile(path: string): Promise<void> {
    try {
      const content = await fileSystemService.readFile(path);
      const basePath = path.replace(/\\/g, "/").replace(/\/[^/]+$/, "");
      const { html } = await markdownService.render(content, {
        basePath,
        theme: settingsStore.theme,
      });
      readerStore.openBook(path, content, html, hashContent(content));

      const stored = await readerDataService.loadFileData(path);
      if (stored) {
        readerStore.setBookmarks(stored.bookmarks);
        // Orphan detection needs the rendered text — BookView resolves
        // anchors after mount and updates the orphan set.
        readerStore.setAnnotations(stored.annotations, []);
      }
    } catch (err) {
      addError(
        `Failed to open file: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }

  async function persistReaderData(): Promise<void> {
    if (!readerStore.activeFilePath) return;
    await readerDataService.saveFileData(readerStore.activeFilePath, {
      contentHash: readerStore.contentHash,
      bookmarks: readerStore.bookmarks,
      annotations: readerStore.annotations,
    });
  }

  return { openFolder, openBookFile, persistReaderData, rebuildTree };
}
