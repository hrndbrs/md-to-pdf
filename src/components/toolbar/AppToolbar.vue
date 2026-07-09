<script setup lang="ts">
import { invoke } from "@tauri-apps/api/core";
import { useDocumentStore } from "@/stores/document";
import { useSettingsStore } from "@/stores/settings";
import { useReaderStore } from "@/stores/reader";

const emit = defineEmits<{
  new: [];
  open: [];
  save: [];
  saveAs: [];
  "open-folder": [];
  export: [];
  settings: [];
  "toggle-mode": [];
}>();

const docStore = useDocumentStore();
const settingsStore = useSettingsStore();
const readerStore = useReaderStore();

function toggleTheme() {
  settingsStore.setTheme(settingsStore.theme === "light" ? "dark" : "light");
  settingsStore.persist();
}

function openRootInFileManager() {
  if (!readerStore.rootDir) return;
  invoke("open_path", { path: readerStore.rootDir }).catch(() => {});
}
</script>

<template>
  <header
    class="app-toolbar h-toolbar-height flex items-center justify-between px-pane-padding border-b border-outline-variant bg-surface-container-low select-none shrink-0"
  >
    <div class="flex items-center gap-4">
      <span class="text-ui-header font-ui-header font-bold text-on-surface">
        MD to PDF
      </span>
      <div class="h-4 w-px bg-outline-variant" />
      <div v-if="readerStore.mode === 'editor'" class="flex items-center gap-0.5">
        <button class="toolbar-icon-btn" title="New (⌘N)" @click="emit('new')">
          <span class="material-symbols-outlined">add</span>
        </button>
        <button
          class="toolbar-icon-btn"
          title="Open (⌘O)"
          @click="emit('open')"
        >
          <span class="material-symbols-outlined">folder_open</span>
        </button>
        <button
          class="toolbar-icon-btn"
          title="Save (⌘S)"
          @click="emit('save')"
        >
          <span class="material-symbols-outlined">save</span>
        </button>
        <button
          class="toolbar-icon-btn"
          title="Save As (⌘⇧S)"
          @click="emit('saveAs')"
        >
          <span class="material-symbols-outlined">save_as</span>
        </button>
      </div>
      <div v-else class="flex items-center gap-0.5">
        <button
          class="toolbar-icon-btn"
          title="Open Folder"
          @click="emit('open-folder')"
        >
          <span class="material-symbols-outlined">folder_open</span>
        </button>
        <button
          v-if="readerStore.rootDir"
          class="toolbar-icon-btn"
          title="Show in file manager"
          @click="openRootInFileManager"
        >
          <span class="material-symbols-outlined">open_in_new</span>
        </button>
      </div>
    </div>

    <div class="flex items-center gap-gap-normal">
      <button
        class="flex items-center gap-2 px-3 h-7 bg-primary text-on-primary rounded text-ui-header font-ui-header hover:brightness-110 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        title="Export PDF (⌘P)"
        :disabled="!docStore.content || readerStore.mode === 'reader'"
        @click="emit('export')"
      >
        <span class="material-symbols-outlined text-4!">picture_as_pdf</span>
        <span>Export PDF</span>
      </button>
      <div class="h-4 w-px bg-outline-variant" />
      <button
        class="toolbar-icon-btn"
        :title="
          readerStore.mode === 'reader'
            ? 'Switch to editor'
            : 'Switch to reader'
        "
        @click="emit('toggle-mode')"
      >
        <span class="material-symbols-outlined">
          {{ readerStore.mode === "reader" ? "edit_document" : "menu_book" }}
        </span>
      </button>
      <button
        class="toolbar-icon-btn"
        title="Settings"
        @click="emit('settings')"
      >
        <span class="material-symbols-outlined">settings</span>
      </button>
      <button
        class="toolbar-icon-btn"
        :title="`Switch to ${settingsStore.theme === 'light' ? 'dark' : 'light'} theme`"
        @click="toggleTheme"
      >
        <span class="material-symbols-outlined">
          {{ settingsStore.theme === "light" ? "dark_mode" : "light_mode" }}
        </span>
      </button>
    </div>
  </header>
</template>

<style scoped>
@reference "../../assets/css/main.css";

.toolbar-icon-btn {
  @apply size-7 flex items-center justify-center rounded text-on-surface-variant hover:bg-surface-container-highest transition-colors cursor-pointer;
}
</style>
