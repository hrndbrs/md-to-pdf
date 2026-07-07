import type { GlobalSearchFileResult, GlobalSearchMatch } from "@/types/reader";

const MAX_SNIPPET_LENGTH = 120;
const MIN_QUERY_LENGTH = 2;

interface IndexedFile {
  path: string;
  name: string;
  relativePath: string;
  lines: string[];
}

export class SearchIndexService {
  private files = new Map<string, IndexedFile>();
  private tokenIndex = new Map<string, Set<string>>();

  build(
    rootDir: string,
    files: Array<{ path: string; content: string }>,
  ): void {
    this.clear();
    const normalizedRoot = rootDir.replace(/\\/g, "/").replace(/\/$/, "");
    for (const file of files) {
      const path = file.path.replace(/\\/g, "/");
      const relativePath = path.startsWith(`${normalizedRoot}/`)
        ? path.slice(normalizedRoot.length + 1)
        : path;
      const indexed: IndexedFile = {
        path,
        name: path.split("/").pop() ?? path,
        relativePath,
        lines: file.content.split(/\r?\n/),
      };
      this.files.set(path, indexed);

      for (const token of tokenize(file.content)) {
        let paths = this.tokenIndex.get(token);
        if (!paths) {
          paths = new Set();
          this.tokenIndex.set(token, paths);
        }
        paths.add(path);
      }
    }
  }

  clear(): void {
    this.files.clear();
    this.tokenIndex.clear();
  }

  query(term: string): GlobalSearchFileResult[] {
    const q = term.trim().toLowerCase();
    if (q.length < MIN_QUERY_LENGTH) return [];

    const candidates = this.candidatePaths(q);
    const results: GlobalSearchFileResult[] = [];
    for (const path of candidates) {
      const file = this.files.get(path);
      if (!file) continue;
      const matches = scanLines(file.lines, q);
      if (matches.length > 0) {
        results.push({
          path: file.path,
          name: file.name,
          relativePath: file.relativePath,
          matches,
        });
      }
    }
    return results.sort((a, b) => a.path.localeCompare(b.path));
  }

  private candidatePaths(q: string): Set<string> {
    // Multi-word or punctuated queries bypass the token shortlist —
    // tokens never contain separators, so scan every file instead.
    if (!/^[\p{L}\p{N}_]+$/u.test(q)) return new Set(this.files.keys());
    const out = new Set<string>();
    for (const [token, paths] of this.tokenIndex) {
      if (token.includes(q)) {
        for (const p of paths) out.add(p);
      }
    }
    return out;
  }
}

function tokenize(content: string): Set<string> {
  const tokens = content.toLowerCase().split(/[^\p{L}\p{N}_]+/u);
  return new Set(tokens.filter((t) => t.length >= MIN_QUERY_LENGTH));
}

function scanLines(lines: string[], q: string): GlobalSearchMatch[] {
  const out: GlobalSearchMatch[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lower = line.toLowerCase();
    let idx = lower.indexOf(q);
    while (idx !== -1) {
      out.push(buildMatch(line, i + 1, idx, q.length));
      idx = lower.indexOf(q, idx + q.length);
    }
  }
  return out;
}

function buildMatch(
  line: string,
  lineNumber: number,
  matchStart: number,
  matchLength: number,
): GlobalSearchMatch {
  let snippet = line;
  let offset = matchStart;
  if (line.length > MAX_SNIPPET_LENGTH) {
    const windowStart = Math.max(
      0,
      Math.min(matchStart - 40, line.length - MAX_SNIPPET_LENGTH),
    );
    snippet = line.slice(windowStart, windowStart + MAX_SNIPPET_LENGTH);
    offset = matchStart - windowStart;
  }
  return {
    line: lineNumber,
    snippet,
    matchStart: offset,
    matchEnd: offset + matchLength,
  };
}

export const searchIndexService = new SearchIndexService();
