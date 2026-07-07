import {
  createTextQuoteAnchor,
  resolveTextQuoteAnchor,
} from "@/services/anchoring";
import { useReaderStore } from "@/stores/reader";
import { useReader } from "@/composables/useReader";
import type { Annotation, AnnotationColor } from "@/types/reader";

export function useAnnotations() {
  const readerStore = useReaderStore();
  const { persistReaderData } = useReader();

  async function createAnnotation(
    bookText: string,
    start: number,
    end: number,
    color: AnnotationColor,
    note: string,
  ): Promise<Annotation> {
    const anchor = createTextQuoteAnchor(bookText, start, end);
    const annotation: Annotation = {
      id: crypto.randomUUID(),
      ...anchor,
      color,
      note,
      createdAt: Date.now(),
    };
    readerStore.addAnnotation(annotation);
    await persistReaderData();
    return annotation;
  }

  async function editAnnotation(
    id: string,
    patch: { color?: AnnotationColor; note?: string },
  ): Promise<void> {
    readerStore.updateAnnotation(id, patch);
    await persistReaderData();
  }

  async function deleteAnnotation(id: string): Promise<void> {
    readerStore.removeAnnotation(id);
    await persistReaderData();
  }

  function resolveAll(
    bookText: string,
  ): Map<string, { start: number; end: number } | null> {
    const resolved = new Map<string, { start: number; end: number } | null>();
    const orphanIds: string[] = [];
    for (const annotation of readerStore.annotations) {
      const match = resolveTextQuoteAnchor(bookText, annotation);
      resolved.set(annotation.id, match);
      if (!match) orphanIds.push(annotation.id);
    }
    readerStore.setAnnotations([...readerStore.annotations], orphanIds);
    return resolved;
  }

  return { createAnnotation, editAnnotation, deleteAnnotation, resolveAll };
}
