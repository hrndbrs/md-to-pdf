<script setup lang="ts">
import { computed, watch } from "vue";

import FileTreeItem from "./FileTreeItem.vue";
import { filterFileTree, collectDirPaths } from "@/services/fileTree";
import { useReaderStore } from "@/stores/reader";

const readerStore = useReaderStore();

const visibleTree = computed(() =>
  filterFileTree(readerStore.tree, readerStore.treeFilter),
);

watch(
  () => readerStore.treeFilter,
  (filter) => {
    if (filter.trim()) {
      readerStore.expandDirs(collectDirPaths(visibleTree.value));
    }
  },
);
</script>

<template>
  <div class="flex flex-col h-full">
    <div class="p-2 shrink-0">
      <input
        :value="readerStore.treeFilter"
        type="text"
        placeholder="Filter files"
        class="w-full h-7 px-2 bg-surface-container-low border border-outline-variant rounded text-ui-body font-ui-body text-on-surface focus:outline-none focus:border-primary"
        @input="
          readerStore.setTreeFilter(($event.target as HTMLInputElement).value)
        "
      />
    </div>
    <div class="flex-1 overflow-y-auto pb-2">
      <FileTreeItem
        v-for="node in visibleTree"
        :key="node.path"
        :node="node"
        :depth="0"
      />
      <p
        v-if="visibleTree.length === 0"
        class="px-3 py-2 text-ui-label-sm font-ui-label-sm text-on-surface-variant"
      >
        No markdown files match.
      </p>
    </div>
  </div>
</template>
