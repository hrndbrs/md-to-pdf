<script setup lang="ts">
import { defineAsyncComponent, h, onMounted, ref, watch } from "vue";
import { getCurrentWebviewWindow } from "@tauri-apps/api/webviewWindow";
import AppToolbar from "@/components/toolbar/AppToolbar.vue";
import StatusBar from "@/components/common/StatusBar.vue";
import ErrorBanner from "@/components/common/ErrorBanner.vue";
import EditorPane from "@/components/editor/EditorPane.vue";
import PreviewPane from "@/components/preview/PreviewPane.vue";
import LoadingSpinner from "@/components/common/LoadingSpinner.vue";
import { useSettingsStore } from "@/stores/settings";
import { usePreviewStore } from "@/stores/preview";
import { useReaderStore } from "@/stores/reader";
import { useDocument } from "@/composables/useDocument";
import { useTheme } from "@/composables/useTheme";
import { useKeyboard } from "@/composables/useKeyboard";
import { useAppErrors } from "@/composables/useAppErrors";
import { useReader } from "@/composables/useReader";

const ExportDialog = defineAsyncComponent({
  loader: () => import("@/components/dialogs/ExportDialog.vue"),
  loadingComponent: () => h(LoadingSpinner, { overlay: true }),
  delay: 150,
});
const SettingsDialog = defineAsyncComponent({
  loader: () => import("@/components/dialogs/SettingsDialog.vue"),
  loadingComponent: () => h(LoadingSpinner, { overlay: true }),
  delay: 150,
});
const ReaderPane = defineAsyncComponent({
  loader: () => import("@/components/reader/ReaderPane.vue"),
  loadingComponent: LoadingSpinner,
  delay: 150,
});

const settingsStore = useSettingsStore();
const previewStore = usePreviewStore();
const readerStore = useReaderStore();
const { addError, clearAll } = useAppErrors();
const { openFile, newDocument, save, saveAs, openPath, canClose } =
  useDocument();
const { openFolder, rebuildTree } = useReader();

const showSettings = ref(false);
const showExport = ref(false);
const cursorLine = ref(1);
const cursorCol = ref(1);
const vimModeLabel = ref("");

useTheme();
useKeyboard({
  onNew: newDocument,
  onOpen: openFile,
  onSave: save,
  onSaveAs: saveAs,
  onExport: () => {
    showExport.value = true;
  },
});

watch(
  () => previewStore.brokenImagePaths,
  (paths) => {
    clearAll();
    if (paths.length > 0) {
      addError(
        `${paths.length} image(s) could not be found. Check that image paths are correct relative to the document.`,
        "warning",
      );
    }
  },
  { deep: true },
);

watch(
  () => settingsStore.showDotDirs,
  (value) => rebuildTree(value),
);

onMounted(async () => {
  await settingsStore.loadFromPersisted();
  const win = getCurrentWebviewWindow();
  await win.onCloseRequested(async (event) => {
    const ok = await canClose();
    if (!ok) event.preventDefault();
  });
});
</script>

<template>
  <div
    class="app-shell h-screen flex flex-col overflow-hidden"
    :data-theme="settingsStore.theme"
    :class="{ dark: settingsStore.theme === 'dark' }"
  >
    <ErrorBanner />
    <AppToolbar
      @new="newDocument"
      @open="openFile"
      @save="save"
      @save-as="saveAs"
      @open-folder="openFolder"
      @export="showExport = true"
      @settings="showSettings = true"
      @toggle-mode="readerStore.toggleMode()"
    />
    <div
      v-if="readerStore.mode === 'editor'"
      class="flex-1 flex overflow-hidden relative"
    >
      <EditorPane
        class="flex-1 overflow-hidden"
        @cursor-change="
          (l, c) => {
            cursorLine = l;
            cursorCol = c;
          }
        "
        @save="save"
        @vim-mode-change="
          (m) => {
            vimModeLabel = m;
          }
        "
      />
      <div class="w-px bg-outline-variant shrink-0" />
      <PreviewPane
        class="flex-1 overflow-hidden"
        @request-open="(path?: string) => (path ? openPath(path) : openFile())"
      />
    </div>
    <ReaderPane v-else />
    <StatusBar
      :line="cursorLine"
      :column="cursorCol"
      :vim-mode="vimModeLabel"
    />

    <ExportDialog v-if="showExport" @cancel="showExport = false" />
    <SettingsDialog v-if="showSettings" @close="showSettings = false" />
  </div>
</template>
