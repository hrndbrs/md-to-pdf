<script lang="ts">
// Module-scope (shared across all instances): stops whichever other
// KeyBindButton is currently listening when a new one starts capturing.
let activeStopCapture: (() => void) | null = null;
</script>

<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";

const props = defineProps<{ modelValue: string; label: string }>();
const emit = defineEmits<{ "update:modelValue": [key: string] }>();

const CAPTURE_TIMEOUT_MS = 3000;

const KEY_LABELS: Record<string, string> = {
  ArrowLeft: "←",
  ArrowRight: "→",
  ArrowUp: "↑",
  ArrowDown: "↓",
  " ": "Space",
};

function formatKey(key: string): string {
  return KEY_LABELS[key] ?? key;
}

const listening = ref(false);
let timeoutId: ReturnType<typeof setTimeout> | null = null;

function onKeyDown(e: KeyboardEvent) {
  e.preventDefault();
  e.stopPropagation();
  emit("update:modelValue", e.key);
  stopCapture();
}

function startCapture() {
  if (listening.value) return;
  activeStopCapture?.();
  listening.value = true;
  window.addEventListener("keydown", onKeyDown, true);
  timeoutId = setTimeout(stopCapture, CAPTURE_TIMEOUT_MS);
  activeStopCapture = stopCapture;
}

function stopCapture() {
  window.removeEventListener("keydown", onKeyDown, true);
  if (timeoutId) {
    clearTimeout(timeoutId);
    timeoutId = null;
  }
  listening.value = false;
  if (activeStopCapture === stopCapture) activeStopCapture = null;
}

onBeforeUnmount(stopCapture);
</script>

<template>
  <button
    class="flex-1 py-1.5 rounded text-ui-body font-ui-body font-medium transition-all bg-surface-container-high hover:bg-surface-container-highest text-on-surface-variant"
    :class="listening ? 'ring-2 ring-primary' : ''"
    :aria-label="`Change key binding for ${props.label}`"
    :disabled="listening"
    @click="startCapture"
  >
    {{ listening ? "Press any key…" : formatKey(props.modelValue) }}
  </button>
</template>
