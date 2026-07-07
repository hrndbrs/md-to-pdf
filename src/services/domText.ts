export function getTextContent(root: Element): string {
  return root.textContent ?? "";
}

interface TextNodePosition {
  node: Text;
  start: number;
  end: number;
}

function collectTextNodes(root: Element): TextNodePosition[] {
  // Filter manually rather than via TreeWalker's whatToShow — happy-dom's
  // TreeWalker does not honor the SHOW_TEXT filter in the test environment.
  const doc = root.ownerDocument;
  const walker = doc.createTreeWalker(root);
  const out: TextNodePosition[] = [];
  let offset = 0;
  let current = walker.nextNode();
  while (current) {
    if (current.nodeType === Node.TEXT_NODE) {
      const text = current as Text;
      const length = text.data.length;
      out.push({ node: text, start: offset, end: offset + length });
      offset += length;
    }
    current = walker.nextNode();
  }
  return out;
}

export function offsetToRange(
  root: Element,
  start: number,
  end: number,
): Range | null {
  if (end <= start) return null;
  const nodes = collectTextNodes(root);
  const startPos = nodes.find((p) => start >= p.start && start < p.end);
  const endPos = nodes.find((p) => end > p.start && end <= p.end);
  if (!startPos || !endPos) return null;

  const range = root.ownerDocument.createRange();
  range.setStart(startPos.node, start - startPos.start);
  range.setEnd(endPos.node, end - endPos.start);
  return range;
}

export function wrapRangeWithMark(
  root: Element,
  start: number,
  end: number,
  className: string,
  dataset?: Record<string, string>,
  background?: string,
): HTMLElement[] {
  const doc = root.ownerDocument;
  const marks: HTMLElement[] = [];
  const nodes = collectTextNodes(root);

  for (const pos of nodes) {
    const sliceStart = Math.max(start, pos.start);
    const sliceEnd = Math.min(end, pos.end);
    if (sliceStart >= sliceEnd) continue;

    let target = pos.node;
    if (sliceStart > pos.start) {
      target = target.splitText(sliceStart - pos.start);
    }
    if (sliceEnd < pos.end) {
      target.splitText(sliceEnd - sliceStart);
    }

    const mark = doc.createElement("mark");
    mark.className = className;
    if (background) mark.style.backgroundColor = background;
    if (dataset) {
      for (const [key, value] of Object.entries(dataset)) {
        mark.dataset[key] = value;
      }
    }
    target.parentNode?.insertBefore(mark, target);
    mark.appendChild(target);
    marks.push(mark);
  }
  return marks;
}

export function unwrapMarks(root: Element, className: string): void {
  const marks = Array.from(root.querySelectorAll(`mark.${className}`));
  for (const mark of marks) {
    const parent = mark.parentNode;
    if (!parent) continue;
    while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
    parent.removeChild(mark);
  }
  root.normalize();
}
