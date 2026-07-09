<script setup lang="ts">
import { onMounted, onBeforeUnmount } from "vue";
import { useSettingsStore } from "@/stores/settings";
import KeyBindButton from "@/components/common/KeyBindButton.vue";
import type { Theme, PaperSize, ExplorerPosition } from "@/types/settings";

const READER_KEY_ACTIONS: { action: "prev" | "next"; label: string }[] = [
  { action: "prev", label: "Previous" },
  { action: "next", label: "Next" },
];

const emit = defineEmits<{ close: [] }>();
const store = useSettingsStore();

function onTheme(t: Theme) {
  store.setTheme(t);
  store.persist();
}

function onFontSize(e: Event) {
  const val = parseInt((e.target as HTMLInputElement).value, 10);
  if (val >= 10 && val <= 32) {
    store.setFontSize(val);
    store.persist();
  }
}

function onPaperSize(ps: PaperSize) {
  store.setPaperSize(ps);
  store.persist();
}

function onVimMode(v: boolean) {
  store.setVimMode(v);
  store.persist();
}

function onFormatOnSave(v: boolean) {
  store.setFormatOnSave(v);
  store.persist();
}

function onShowDotDirs(v: boolean) {
  store.setShowDotDirs(v);
  store.persist();
}

function onExplorerPosition(p: ExplorerPosition) {
  store.setExplorerPosition(p);
  store.persist();
}

function onReaderKeyBind(action: "prev" | "next", key: string) {
  store.setReaderKeyBinding(action, key);
  store.persist();
}

function onReaderFontSize(e: Event) {
  const val = parseInt((e.target as HTMLInputElement).value, 10);
  if (val >= 12 && val <= 28) {
    store.setReaderFontSize(val);
    store.persist();
  }
}

function onKeyDown(e: KeyboardEvent) {
  if (e.key === "Escape") emit("close");
}

onMounted(() => window.addEventListener("keydown", onKeyDown));
onBeforeUnmount(() => window.removeEventListener("keydown", onKeyDown));
</script>

<template>
  <div
    class="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
    @click.self="emit('close')"
  >
    <div
      class="w-full max-w-105 max-h-full bg-surface-container-lowest border border-outline-variant rounded-lg flex flex-col overflow-hidden"
    >
      <!-- Header -->
      <div
        class="h-toolbar-height flex items-center px-pane-padding border-b border-outline-variant bg-surface-container-low shrink-0"
      >
        <h1 class="text-ui-header font-ui-header text-on-surface flex-1">
          Settings
        </h1>
      </div>

      <!-- Content -->
      <div class="p-pane-padding space-y-6 overflow-y-auto min-h-0">
        <!-- Appearance -->
        <section class="space-y-2">
          <label
            class="text-ui-label-sm font-ui-label-sm text-on-surface-variant uppercase block"
          >
            Appearance
          </label>
          <div class="flex p-1 bg-surface-container-high rounded-lg gap-1">
            <button
              v-for="t in ['light', 'dark'] as Theme[]"
              :key="t"
              class="flex-1 flex items-center justify-center gap-2 py-1.5 rounded text-ui-body font-ui-body font-medium transition-all"
              :class="
                store.theme === t
                  ? 'bg-primary-container text-on-primary-container shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container-highest'
              "
              @click="onTheme(t)"
            >
              <span class="material-symbols-outlined text-4.5!">
                {{ t === "light" ? "light_mode" : "dark_mode" }}
              </span>
              {{ t.charAt(0).toUpperCase() + t.slice(1) }}
            </button>
          </div>
        </section>

        <!-- Font size -->
        <section class="space-y-2">
          <label
            class="text-ui-label-sm font-ui-label-sm text-on-surface-variant uppercase block"
            for="editor-font-size"
          >
            Editor font size
          </label>
          <input
            id="editor-font-size"
            type="number"
            min="10"
            max="32"
            :value="store.editorFontSize"
            class="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-editor-main text-editor-main text-on-surface transition-all"
            @change="onFontSize"
          />
        </section>

        <!-- Paper size -->
        <section class="space-y-2">
          <label
            class="text-ui-label-sm font-ui-label-sm text-on-surface-variant uppercase block"
          >
            Default paper size
          </label>
          <p
            class="text-ui-label-sm font-ui-label-sm text-on-surface-variant opacity-70 italic"
          >
            Informational only — actual size is set in the OS print dialog.
          </p>
          <div class="flex p-1 bg-surface-container-high rounded-lg gap-1">
            <button
              v-for="ps in ['A4', 'Letter'] as PaperSize[]"
              :key="ps"
              class="flex-1 py-1.5 rounded text-ui-body font-ui-body font-medium transition-all"
              :class="
                store.defaultPaperSize === ps
                  ? 'bg-primary-container text-on-primary-container shadow-sm'
                  : 'text-on-surface-variant hover:bg-surface-container-highest'
              "
              @click="onPaperSize(ps)"
            >
              {{ ps }}
            </button>
          </div>
        </section>

        <!-- Editor -->
        <section class="space-y-3">
          <label
            class="text-ui-label-sm font-ui-label-sm text-on-surface-variant uppercase block"
          >
            Editor
          </label>

          <div class="flex items-center justify-between">
            <span class="text-ui-body font-ui-body text-on-surface"
              >Vim mode</span
            >
            <button
              class="relative w-10 h-6 rounded-full transition-colors focus:outline-none"
              :class="
                store.vimMode ? 'bg-primary' : 'bg-surface-container-highest'
              "
              :aria-pressed="store.vimMode"
              aria-label="Toggle Vim mode"
              @click="onVimMode(!store.vimMode)"
            >
              <span
                class="absolute top-1 w-4 h-4 rounded-full bg-white transition-transform shadow"
                :class="store.vimMode ? 'translate-x-0' : '-translate-x-4'"
              />
            </button>
          </div>

          <div class="flex items-center justify-between">
            <span class="text-ui-body font-ui-body text-on-surface">
              Format on save
            </span>
            <button
              class="relative w-10 h-6 rounded-full transition-colors focus:outline-none"
              :class="
                store.formatOnSave
                  ? 'bg-primary'
                  : 'bg-surface-container-highest'
              "
              :aria-pressed="store.formatOnSave"
              aria-label="Toggle format on save"
              @click="onFormatOnSave(!store.formatOnSave)"
            >
              <span
                class="absolute top-1 w-4 h-4 rounded-full bg-white transition-transform shadow"
                :class="store.formatOnSave ? 'translate-x-0' : '-translate-x-4'"
              />
            </button>
          </div>
        </section>
        <!-- Reader -->
        <section class="space-y-3">
          <label
            class="text-ui-label-sm font-ui-label-sm text-on-surface-variant uppercase block"
          >
            Reader
          </label>

          <div class="flex items-center justify-between">
            <span class="text-ui-body font-ui-body text-on-surface">
              Show hidden (dot) folders
            </span>
            <button
              class="relative w-10 h-6 rounded-full transition-colors focus:outline-none"
              :class="
                store.showDotDirs
                  ? 'bg-primary'
                  : 'bg-surface-container-highest'
              "
              :aria-pressed="store.showDotDirs"
              aria-label="Toggle showing hidden dot folders"
              @click="onShowDotDirs(!store.showDotDirs)"
            >
              <span
                class="absolute top-1 w-4 h-4 rounded-full bg-white transition-transform shadow"
                :class="store.showDotDirs ? 'translate-x-0' : '-translate-x-4'"
              />
            </button>
          </div>

          <div class="space-y-2">
            <span class="text-ui-body font-ui-body text-on-surface block">
              Explorer position
            </span>
            <div class="flex p-1 bg-surface-container-high rounded-lg gap-1">
              <button
                v-for="p in ['left', 'right'] as ExplorerPosition[]"
                :key="p"
                class="flex-1 py-1.5 rounded text-ui-body font-ui-body font-medium transition-all"
                :class="
                  store.explorerPosition === p
                    ? 'bg-primary-container text-on-primary-container shadow-sm'
                    : 'text-on-surface-variant hover:bg-surface-container-highest'
                "
                @click="onExplorerPosition(p)"
              >
                {{ p.charAt(0).toUpperCase() + p.slice(1) }}
              </button>
            </div>
          </div>

          <div class="space-y-2">
            <span class="text-ui-body font-ui-body text-on-surface block">
              Page navigation keys
            </span>
            <table class="w-full table-fixed border-separate border-spacing-2">
              <tbody class="text-ui-body font-ui-body text-on-surface-variant">
                <tr v-for="entry in READER_KEY_ACTIONS" :key="entry.action">
                  <td>{{ entry.label }}</td>
                  <td>
                    <KeyBindButton
                      class="w-full"
                      :label="entry.label"
                      :model-value="store.readerKeyBindings[entry.action]"
                      @update:model-value="
                        (k) => onReaderKeyBind(entry.action, k)
                      "
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="space-y-2">
            <label
              class="text-ui-body font-ui-body text-on-surface block"
              for="reader-font-size"
            >
              Reader font size
            </label>
            <input
              id="reader-font-size"
              type="number"
              min="12"
              max="28"
              :value="store.readerFontSize"
              class="w-full h-10 px-3 bg-surface-container-low border border-outline-variant rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary font-editor-main text-editor-main text-on-surface transition-all"
              @change="onReaderFontSize"
            />
          </div>
        </section>
      </div>

      <!-- Footer -->
      <div
        class="px-pane-padding py-3 bg-surface-container-low border-t border-outline-variant flex justify-end shrink-0"
      >
        <button
          class="px-5 py-2 text-ui-header font-ui-header text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest rounded-lg transition-colors"
          @click="emit('close')"
        >
          Close
        </button>
      </div>
    </div>
  </div>
</template>
