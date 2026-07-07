<script setup lang="ts">
import { ref } from "vue";

import { ANNOTATION_COLORS, type AnnotationColor } from "@/types/reader";

const props = defineProps<{
  x: number;
  y: number;
  initialColor?: AnnotationColor;
  initialNote?: string;
  editing: boolean;
}>();

const emit = defineEmits<{
  confirm: [color: AnnotationColor, note: string];
  delete: [];
  close: [];
}>();

const color = ref<AnnotationColor>(props.initialColor ?? "yellow");
const note = ref(props.initialNote ?? "");
const colors = Object.keys(ANNOTATION_COLORS) as AnnotationColor[];
</script>

<template>
  <div
    class="absolute z-20 w-64 bg-surface-container-lowest border border-outline-variant rounded-lg shadow-lg p-3 space-y-2"
    :style="{ left: `${x}px`, top: `${y}px` }"
    @mousedown.stop
  >
    <div class="flex items-center gap-2">
      <button
        v-for="c in colors"
        :key="c"
        class="size-6 rounded-full border-2 transition-transform"
        :class="color === c ? 'border-primary scale-110' : 'border-transparent'"
        :style="{ backgroundColor: ANNOTATION_COLORS[c] }"
        :title="c"
        @click="color = c"
      />
      <div class="flex-1" />
      <button
        v-if="editing"
        class="text-on-surface-variant hover:text-error"
        title="Delete annotation"
        @click="emit('delete')"
      >
        <span class="material-symbols-outlined text-5!">delete</span>
      </button>
    </div>
    <textarea
      v-model="note"
      rows="2"
      placeholder="Add a note (optional)"
      class="w-full px-2 py-1 bg-surface-container-low border border-outline-variant rounded text-ui-body font-ui-body text-on-surface focus:outline-none focus:border-primary resize-none"
    />
    <div class="flex justify-end gap-2">
      <button
        class="px-3 py-1 rounded text-ui-body font-ui-body text-on-surface-variant hover:bg-surface-container-highest"
        @click="emit('close')"
      >
        Cancel
      </button>
      <button
        class="px-3 py-1 rounded bg-primary text-on-primary text-ui-body font-ui-body hover:brightness-110"
        @click="emit('confirm', color, note)"
      >
        {{ editing ? "Save" : "Highlight" }}
      </button>
    </div>
  </div>
</template>
