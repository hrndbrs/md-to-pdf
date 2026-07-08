import type { FileTreeNode } from "@/types/reader";
import type { RawDirEntry } from "@/services/fileSystem";

const MARKDOWN_FILE_RE = /\.(md|markdown)$/i;

export function buildFileTree(
  entries: RawDirEntry[],
  showDotDirs = false,
): FileTreeNode[] {
  const nodes: FileTreeNode[] = [];
  for (const entry of entries) {
    if (!showDotDirs && entry.name.startsWith(".")) continue;
    if (entry.isDirectory) {
      const children = buildFileTree(entry.children ?? [], showDotDirs);
      if (children.length === 0) continue;
      nodes.push({
        name: entry.name,
        path: entry.path,
        isDirectory: true,
        children,
      });
    } else if (MARKDOWN_FILE_RE.test(entry.name)) {
      nodes.push({
        name: entry.name,
        path: entry.path,
        isDirectory: false,
        children: [],
      });
    }
  }
  return sortNodes(nodes);
}

function sortNodes(nodes: FileTreeNode[]): FileTreeNode[] {
  return [...nodes].sort((a, b) => {
    if (a.isDirectory !== b.isDirectory) return a.isDirectory ? -1 : 1;
    return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
  });
}

export function filterFileTree(
  nodes: FileTreeNode[],
  query: string,
): FileTreeNode[] {
  const q = query.trim().toLowerCase();
  if (!q) return nodes;
  const out: FileTreeNode[] = [];
  for (const node of nodes) {
    if (node.isDirectory) {
      const children = filterFileTree(node.children, q);
      if (children.length > 0) out.push({ ...node, children });
    } else if (node.name.toLowerCase().includes(q)) {
      out.push(node);
    }
  }
  return out;
}

export function collectDirPaths(nodes: FileTreeNode[]): string[] {
  const out: string[] = [];
  for (const node of nodes) {
    if (node.isDirectory) {
      out.push(node.path);
      out.push(...collectDirPaths(node.children));
    }
  }
  return out;
}
