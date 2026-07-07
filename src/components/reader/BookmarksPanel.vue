<script setup lang="ts">
import { onMounted, ref, watch } from "vue";

import { useReaderStore } from "@/stores/reader";
import { useReader } from "@/composables/useReader";
import { readerDataService } from "@/services/readerData";
import type { Bookmark } from "@/types/reader";

interface FileBookmarks {
  path: string;
  name: string;
  bookmarks: Bookmark[];
}

const readerStore = useReaderStore();
const { openBookFile, persistReaderData } = useReader();

const groups = ref<FileBookmarks[]>([]);

async function refresh() {
  if (!readerStore.rootDir) {
    groups.value = [];
    return;
  }
  const all = await readerDataService.loadAllForDir(readerStore.rootDir);
  const out: FileBookmarks[] = [];
  for (const [path, data] of Object.entries(all)) {
    if (data.bookmarks.length === 0) continue;
    out.push({
      path,
      name: path.split("/").pop() ?? path,
      bookmarks: data.bookmarks,
    });
  }
  // Active file's in-memory bookmarks are the source of truth (not yet
  // reflected in the persisted store until persistReaderData runs).
  if (readerStore.activeFilePath) {
    const idx = out.findIndex((g) => g.path === readerStore.activeFilePath);
    const entry: FileBookmarks = {
      path: readerStore.activeFilePath,
      name: readerStore.activeFilePath.split("/").pop() ?? "",
      bookmarks: readerStore.bookmarks,
    };
    if (readerStore.bookmarks.length > 0) {
      if (idx >= 0) out[idx] = entry;
      else out.push(entry);
    } else if (idx >= 0) {
      out.splice(idx, 1);
    }
  }
  groups.value = out.sort((a, b) => a.path.localeCompare(b.path));
}

async function jumpTo(path: string, blockIndex: number) {
  if (readerStore.activeFilePath !== path) {
    await openBookFile(path);
  }
  readerStore.requestJump({ kind: "block", value: blockIndex });
}

async function remove(path: string, id: string) {
  if (readerStore.activeFilePath === path) {
    readerStore.removeBookmark(id);
    await persistReaderData();
  } else {
    const data = await readerDataService.loadFileData(path);
    if (!data) return;
    await readerDataService.saveFileData(path, {
      ...data,
      bookmarks: data.bookmarks.filter((b) => b.id !== id),
    });
  }
  await refresh();
}

onMounted(refresh);
watch(() => readerStore.rootDir, refresh);
watch(() => readerStore.bookmarks, refresh, { deep: true });
</script>

<template>
  <div class="p-2 space-y-3">
    <p
      v-if="groups.length === 0"
      class="px-1 py-2 text-ui-label-sm font-ui-label-sm text-on-surface-variant"
    >
      No bookmarks yet.
    </p>
    <div v-for="group in groups" :key="group.path" class="space-y-1">
      <p
        class="px-1 text-ui-label-sm font-ui-label-sm text-on-surface-variant uppercase truncate"
        :title="group.path"
      >
        {{ group.name }}
      </p>
      <div
        v-for="bookmark in group.bookmarks"
        :key="bookmark.id"
        class="group flex items-start gap-2 px-2 py-1.5 rounded hover:bg-surface-container-highest cursor-pointer"
        @click="jumpTo(group.path, bookmark.blockIndex)"
      >
        <span
          class="material-symbols-outlined text-4! text-error shrink-0 mt-0.5"
          >bookmark</span
        >
        <span
          class="flex-1 text-ui-body font-ui-body text-on-surface line-clamp-2"
        >
          {{ bookmark.snippet || "(empty block)" }}
        </span>
        <button
          class="opacity-0 group-hover:opacity-100 text-on-surface-variant hover:text-error transition-opacity"
          title="Delete bookmark"
          @click.stop="remove(group.path, bookmark.id)"
        >
          <span class="material-symbols-outlined text-4!">close</span>
        </button>
      </div>
    </div>
  </div>
</template>
