<script setup lang="ts">
import FileTreePanel from "./FileTreePanel.vue";
import BookmarksPanel from "./BookmarksPanel.vue";
import AnnotationsPanel from "./AnnotationsPanel.vue";
import GlobalSearchPanel from "./GlobalSearchPanel.vue";
import { useReaderStore } from "@/stores/reader";
import type { SidebarTab } from "@/types/reader";

const readerStore = useReaderStore();

const tabs: Array<{ id: SidebarTab; icon: string; title: string }> = [
  { id: "files", icon: "description", title: "Files" },
  { id: "search", icon: "search", title: "Search" },
  { id: "bookmarks", icon: "bookmarks", title: "Bookmarks" },
  { id: "annotations", icon: "format_ink_highlighter", title: "Annotations" },
];
</script>

<template>
  <div class="h-full flex flex-col bg-surface-container-low overflow-hidden">
    <div class="flex border-b border-outline-variant shrink-0">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="flex-1 h-9 flex items-center justify-center transition-colors"
        :class="
          readerStore.sidebarTab === tab.id
            ? 'text-on-surface border-b-2 border-primary'
            : 'text-on-surface-variant hover:text-on-surface'
        "
        :title="tab.title"
        @click="readerStore.setSidebarTab(tab.id)"
      >
        <span class="material-symbols-outlined text-5!">{{ tab.icon }}</span>
      </button>
    </div>

    <div class="flex-1 overflow-y-auto">
      <FileTreePanel v-if="readerStore.sidebarTab === 'files'" />
      <GlobalSearchPanel v-else-if="readerStore.sidebarTab === 'search'" />
      <BookmarksPanel v-else-if="readerStore.sidebarTab === 'bookmarks'" />
      <AnnotationsPanel v-else />
    </div>
  </div>
</template>
