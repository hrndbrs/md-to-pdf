<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

import { searchIndexService } from "@/services/searchIndex";
import { useReaderStore } from "@/stores/reader";
import { useReader } from "@/composables/useReader";
import type { GlobalSearchFileResult, GlobalSearchMatch } from "@/types/reader";

const readerStore = useReaderStore();
const { openBookFile } = useReader();

const query = ref("");
const results = ref<GlobalSearchFileResult[]>([]);
const inputRef = ref<HTMLInputElement | null>(null);
let debounceTimer: ReturnType<typeof setTimeout> | null = null;

function onInput(e: Event) {
  query.value = (e.target as HTMLInputElement).value;
  if (debounceTimer) clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    results.value = searchIndexService.query(query.value);
  }, 250);
}

function sourceOffsetOf(match: GlobalSearchMatch, content: string): number {
  const lines = content.split(/\r?\n/);
  let offset = 0;
  for (let i = 0; i < match.line - 1 && i < lines.length; i++) {
    offset += lines[i].length + 1;
  }
  return offset + match.matchStart;
}

async function openResult(
  file: GlobalSearchFileResult,
  match: GlobalSearchMatch,
) {
  if (readerStore.activeFilePath !== file.path) {
    await openBookFile(file.path);
  }
  const sourceOffset = sourceOffsetOf(match, readerStore.activeFileContent);
  const fraction =
    sourceOffset / Math.max(1, readerStore.activeFileContent.length);
  readerStore.openBookSearch();
  readerStore.setBookSearch(query.value.trim(), []);
  readerStore.requestJump({ kind: "text", value: fraction, length: -1 });
}

onMounted(() => inputRef.value?.focus());
onBeforeUnmount(() => {
  if (debounceTimer) clearTimeout(debounceTimer);
});
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="p-2 shrink-0">
      <input
        ref="inputRef"
        :value="query"
        type="text"
        placeholder="Search in folder"
        class="w-full h-7 px-2 bg-surface-container-low border border-outline-variant rounded text-ui-body font-ui-body text-on-surface focus:outline-none focus:border-primary"
        @input="onInput"
      />
    </div>
    <div class="flex-1 overflow-y-auto pb-2">
      <div v-for="file in results" :key="file.path" class="mb-1">
        <p
          class="px-3 py-1 text-ui-label-sm font-ui-label-sm text-on-surface font-medium truncate"
          :title="file.relativePath"
        >
          {{ file.name }}
          <span class="text-on-surface-variant font-normal">{{
            file.relativePath
          }}</span>
        </p>
        <button
          v-for="(match, i) in file.matches"
          :key="`${file.path}:${match.line}:${i}`"
          class="w-full text-left px-3 py-1 hover:bg-surface-container-highest text-ui-body font-ui-body text-on-surface-variant"
          @click="openResult(file, match)"
        >
          <span class="text-on-surface-variant opacity-60 mr-1"
            >{{ match.line }}:</span
          >
          <span>{{ match.snippet.slice(0, match.matchStart) }}</span
          ><span
            class="bg-tertiary-container text-on-tertiary-container rounded-sm"
            >{{
              match.snippet.slice(match.matchStart, match.matchEnd)
            }}</span
          ><span>{{ match.snippet.slice(match.matchEnd) }}</span>
        </button>
      </div>
      <p
        v-if="query.trim().length >= 2 && results.length === 0"
        class="px-3 py-2 text-ui-label-sm font-ui-label-sm text-on-surface-variant"
      >
        No results.
      </p>
    </div>
  </div>
</template>
