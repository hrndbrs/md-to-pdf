import type { SearchMatch } from "@/types/reader";

export function findMatches(text: string, query: string): SearchMatch[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const haystack = text.toLowerCase();
  const out: SearchMatch[] = [];
  let idx = haystack.indexOf(q);
  while (idx !== -1) {
    out.push({ start: idx, end: idx + q.length });
    idx = haystack.indexOf(q, idx + q.length);
  }
  return out;
}

export function nextMatchIndex(current: number, total: number): number {
  if (total === 0) return -1;
  return (current + 1) % total;
}

export function prevMatchIndex(current: number, total: number): number {
  if (total === 0) return -1;
  return (current - 1 + total) % total;
}
