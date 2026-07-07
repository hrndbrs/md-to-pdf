import type { SearchMatch } from "@/types/reader";

const CONTEXT_LENGTH = 32;

export interface TextQuoteAnchor {
  quote: string;
  prefix: string;
  suffix: string;
  approxOffset: number;
}

export function hashContent(content: string): string {
  let hash = 5381;
  for (let i = 0; i < content.length; i++) {
    hash = ((hash << 5) + hash + content.charCodeAt(i)) >>> 0;
  }
  return hash.toString(16);
}

export function createTextQuoteAnchor(
  text: string,
  start: number,
  end: number,
): TextQuoteAnchor {
  return {
    quote: text.slice(start, end),
    prefix: text.slice(Math.max(0, start - CONTEXT_LENGTH), start),
    suffix: text.slice(end, end + CONTEXT_LENGTH),
    approxOffset: start,
  };
}

export function resolveTextQuoteAnchor(
  text: string,
  anchor: TextQuoteAnchor,
): SearchMatch | null {
  if (!anchor.quote) return null;

  const candidates: number[] = [];
  let idx = text.indexOf(anchor.quote);
  while (idx !== -1) {
    candidates.push(idx);
    idx = text.indexOf(anchor.quote, idx + 1);
  }
  if (candidates.length === 0) return null;

  let best = candidates[0];
  let bestScore = -Infinity;
  for (const candidate of candidates) {
    const prefix = text.slice(
      Math.max(0, candidate - anchor.prefix.length),
      candidate,
    );
    const suffixStart = candidate + anchor.quote.length;
    const suffix = text.slice(suffixStart, suffixStart + anchor.suffix.length);
    let score = 0;
    if (prefix === anchor.prefix) score += 2;
    if (suffix === anchor.suffix) score += 2;
    score -=
      Math.abs(candidate - anchor.approxOffset) / Math.max(1, text.length);
    if (score > bestScore) {
      bestScore = score;
      best = candidate;
    }
  }
  return { start: best, end: best + anchor.quote.length };
}

export function snippetAt(text: string, offset: number, length = 80): string {
  const start = Math.max(
    0,
    Math.min(offset, Math.max(0, text.length - length)),
  );
  return text.slice(start, start + length).trim();
}
