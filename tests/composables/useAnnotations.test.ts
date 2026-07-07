import { describe, it, expect, vi, beforeEach } from "vitest";
import { setActivePinia, createPinia } from "pinia";
import { load } from "@tauri-apps/plugin-store";

import { useAnnotations } from "@/composables/useAnnotations";
import { useReaderStore } from "@/stores/reader";

const TEXT = "The quick brown fox jumps over the lazy dog";

describe("useAnnotations", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.mocked(load).mockResolvedValue({
      get: vi.fn().mockResolvedValue(undefined),
      set: vi.fn().mockResolvedValue(undefined),
      save: vi.fn().mockResolvedValue(undefined),
    } as never);
    useReaderStore().openBook("/r/a.md", "src", "<html></html>", "h");
  });

  it("createAnnotation stores an anchored annotation", async () => {
    const { createAnnotation } = useAnnotations();
    const a = await createAnnotation(TEXT, 4, 9, "yellow", "note!");
    expect(a.quote).toBe("quick");
    expect(a.color).toBe("yellow");
    expect(useReaderStore().annotations).toHaveLength(1);
  });

  it("editAnnotation updates color and note", async () => {
    const { createAnnotation, editAnnotation } = useAnnotations();
    const a = await createAnnotation(TEXT, 4, 9, "yellow", "");
    await editAnnotation(a.id, { color: "pink", note: "n" });
    const stored = useReaderStore().annotations[0];
    expect(stored.color).toBe("pink");
    expect(stored.note).toBe("n");
  });

  it("deleteAnnotation removes it", async () => {
    const { createAnnotation, deleteAnnotation } = useAnnotations();
    const a = await createAnnotation(TEXT, 4, 9, "blue", "");
    await deleteAnnotation(a.id);
    expect(useReaderStore().annotations).toHaveLength(0);
  });

  it("resolveAll resolves anchors and flags orphans", async () => {
    const { createAnnotation, resolveAll } = useAnnotations();
    const good = await createAnnotation(TEXT, 4, 9, "yellow", "");
    const store = useReaderStore();
    store.addAnnotation({
      id: "orphan1",
      quote: "vanished text",
      prefix: "",
      suffix: "",
      approxOffset: 0,
      color: "orange",
      note: "",
      createdAt: 1,
    });

    const resolved = resolveAll(TEXT);

    expect(resolved.get(good.id)).toEqual({ start: 4, end: 9 });
    expect(resolved.get("orphan1")).toBeNull();
    expect(store.orphanedAnnotationIds.has("orphan1")).toBe(true);
    expect(store.orphanedAnnotationIds.has(good.id)).toBe(false);
    expect(store.annotations).toHaveLength(2); // orphan kept, not dropped
  });
});
