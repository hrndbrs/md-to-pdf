<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from "vue";

import ExplorerSidebar from "./ExplorerSidebar.vue";
import ReaderEmpty from "./ReaderEmpty.vue";
import BookView from "./BookView.vue";
import { useReaderStore } from "@/stores/reader";
import { useSettingsStore } from "@/stores/settings";
import { useReader } from "@/composables/useReader";

const readerStore = useReaderStore();
const settingsStore = useSettingsStore();
const { openFolder } = useReader();

const resizing = ref(false);
const sidebarOnRight = computed(
  () => settingsStore.explorerPosition === "right",
);

function startResize(e: MouseEvent) {
  e.preventDefault();
  resizing.value = true;
  window.addEventListener("mousemove", onResize);
  window.addEventListener("mouseup", stopResize);
}

function onResize(e: MouseEvent) {
  const width = sidebarOnRight.value
    ? window.innerWidth - e.clientX
    : e.clientX;
  settingsStore.setExplorerWidth(width);
}

function stopResize() {
  resizing.value = false;
  window.removeEventListener("mousemove", onResize);
  window.removeEventListener("mouseup", stopResize);
  settingsStore.persist();
}

onBeforeUnmount(stopResize);
</script>

<template>
  <div
    class="reader-pane flex-1 flex overflow-hidden"
    :class="{ 'flex-row-reverse': sidebarOnRight, 'select-none': resizing }"
  >
    <template v-if="readerStore.rootDir">
      <ExplorerSidebar
        class="shrink-0"
        :style="{ width: `${settingsStore.explorerWidth}px` }"
      />
      <div
        class="w-1 shrink-0 cursor-col-resize bg-outline-variant/40 hover:bg-primary transition-colors"
        :class="resizing ? 'bg-primary' : ''"
        @mousedown="startResize"
      />
      <div class="flex-1 flex flex-col overflow-hidden bg-surface-container">
        <BookView
          v-if="readerStore.activeFilePath"
          :key="readerStore.activeFilePath"
        />
        <div
          v-else
          class="flex-1 flex items-center justify-center text-on-surface-variant text-ui-body font-ui-body"
        >
          Select a markdown file to read
        </div>
      </div>
    </template>
    <ReaderEmpty v-else @open-folder="openFolder" />
  </div>
</template>
