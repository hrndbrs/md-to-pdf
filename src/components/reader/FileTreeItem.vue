<script setup lang="ts">
import { computed } from "vue";

import { useReaderStore } from "@/stores/reader";
import { useReader } from "@/composables/useReader";
import type { FileTreeNode } from "@/types/reader";

const props = defineProps<{ node: FileTreeNode; depth: number }>();

const readerStore = useReaderStore();
const { openBookFile } = useReader();

const expanded = computed(() => readerStore.expandedDirs.has(props.node.path));
const active = computed(() => readerStore.activeFilePath === props.node.path);

function onClick() {
  if (props.node.isDirectory) readerStore.toggleDir(props.node.path);
  else openBookFile(props.node.path);
}
</script>

<template>
  <div>
    <button
      class="w-full flex items-center gap-1 h-6.5 pr-2 text-ui-body font-ui-body truncate transition-colors"
      :class="
        active
          ? 'bg-primary-container text-on-primary-container'
          : 'text-on-surface hover:bg-surface-container-highest'
      "
      :style="{ paddingLeft: `${8 + depth * 14}px` }"
      :title="node.path"
      @click="onClick"
    >
      <span
        v-if="node.isDirectory"
        class="material-symbols-outlined text-4! shrink-0 transition-transform"
        :class="expanded ? 'rotate-90' : ''"
      >
        chevron_right
      </span>
      <span
        v-else
        class="material-symbols-outlined text-4! shrink-0 opacity-60"
      >
        markdown
      </span>
      <span class="truncate">{{ node.name }}</span>
    </button>
    <template v-if="node.isDirectory && expanded">
      <FileTreeItem
        v-for="child in node.children"
        :key="child.path"
        :node="child"
        :depth="depth + 1"
      />
    </template>
  </div>
</template>
