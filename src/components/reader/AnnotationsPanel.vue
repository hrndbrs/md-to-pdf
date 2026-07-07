<script setup lang="ts">
import { onMounted, ref, watch } from "vue";

import { useReaderStore } from "@/stores/reader";
import { useReader } from "@/composables/useReader";
import { useAnnotations } from "@/composables/useAnnotations";
import { readerDataService } from "@/services/readerData";
import { ANNOTATION_COLORS, type Annotation } from "@/types/reader";

interface FileAnnotations {
  path: string;
  name: string;
  annotations: Annotation[];
  orphanedIds: Set<string>;
}

const readerStore = useReaderStore();
const { openBookFile } = useReader();
const { deleteAnnotation } = useAnnotations();

const groups = ref<FileAnnotations[]>([]);

async function refresh() {
  if (!readerStore.rootDir) {
    groups.value = [];
    return;
  }
  const all = await readerDataService.loadAllForDir(readerStore.rootDir);
  const out: FileAnnotations[] = [];
  for (const [path, data] of Object.entries(all)) {
    if (data.annotations.length === 0) continue;
    out.push({
      path,
      name: path.split("/").pop() ?? path,
      annotations: data.annotations,
      orphanedIds: new Set(),
    });
  }
  if (readerStore.activeFilePath) {
    const idx = out.findIndex((g) => g.path === readerStore.activeFilePath);
    const entry: FileAnnotations = {
      path: readerStore.activeFilePath,
      name: readerStore.activeFilePath.split("/").pop() ?? "",
      annotations: readerStore.annotations,
      orphanedIds: readerStore.orphanedAnnotationIds,
    };
    if (readerStore.annotations.length > 0) {
      if (idx >= 0) out[idx] = entry;
      else out.push(entry);
    } else if (idx >= 0) {
      out.splice(idx, 1);
    }
  }
  groups.value = out.sort((a, b) => a.path.localeCompare(b.path));
}

async function jumpTo(path: string, annotation: Annotation, orphaned: boolean) {
  if (orphaned) return;
  if (readerStore.activeFilePath !== path) {
    await openBookFile(path);
  }
  readerStore.requestJump({ kind: "text", value: annotation.approxOffset });
}

async function remove(path: string, id: string) {
  if (readerStore.activeFilePath === path) {
    await deleteAnnotation(id);
  } else {
    const data = await readerDataService.loadFileData(path);
    if (!data) return;
    await readerDataService.saveFileData(path, {
      ...data,
      annotations: data.annotations.filter((a) => a.id !== id),
    });
  }
  await refresh();
}

onMounted(refresh);
watch(() => readerStore.rootDir, refresh);
watch(() => readerStore.annotations, refresh, { deep: true });
watch(() => readerStore.orphanedAnnotationIds, refresh);
</script>

<template>
  <div class="p-2 space-y-3">
    <p
      v-if="groups.length === 0"
      class="px-1 py-2 text-ui-label-sm font-ui-label-sm text-on-surface-variant"
    >
      No annotations yet.
    </p>
    <div v-for="group in groups" :key="group.path" class="space-y-1">
      <p
        class="px-1 text-ui-label-sm font-ui-label-sm text-on-surface-variant uppercase truncate"
        :title="group.path"
      >
        {{ group.name }}
      </p>
      <div
        v-for="annotation in group.annotations"
        :key="annotation.id"
        class="group flex items-start gap-2 px-2 py-1.5 rounded hover:bg-surface-container-highest cursor-pointer"
        @click="
          jumpTo(group.path, annotation, group.orphanedIds.has(annotation.id))
        "
      >
        <span
          class="size-3 rounded-full shrink-0 mt-1"
          :style="{ backgroundColor: ANNOTATION_COLORS[annotation.color] }"
        />
        <div class="flex-1 min-w-0">
          <p class="text-ui-body font-ui-body text-on-surface line-clamp-2">
            {{ annotation.quote }}
          </p>
          <p
            v-if="annotation.note"
            class="text-ui-label-sm font-ui-label-sm text-on-surface-variant italic line-clamp-1"
          >
            {{ annotation.note }}
          </p>
          <span
            v-if="group.orphanedIds.has(annotation.id)"
            class="text-error text-ui-label-sm font-ui-label-sm"
          >
            orphaned
          </span>
        </div>
        <button
          class="opacity-0 group-hover:opacity-100 text-on-surface-variant hover:text-error transition-opacity"
          title="Delete annotation"
          @click.stop="remove(group.path, annotation.id)"
        >
          <span class="material-symbols-outlined text-4!">close</span>
        </button>
      </div>
    </div>
  </div>
</template>
