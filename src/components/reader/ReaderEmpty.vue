<script setup lang="ts">
const emit = defineEmits<{ "open-folder": [] }>();
</script>

<template>
  <div
    class="flex-1 flex flex-col items-center justify-center gap-4 text-on-surface-variant bg-surface-container"
  >
    <span class="material-symbols-outlined text-6xl! opacity-40"
      >menu_book</span
    >
    <p class="text-ui-body font-ui-body">Open a folder to start reading</p>
    <button
      class="flex items-center gap-2 px-4 h-9 bg-primary text-on-primary rounded text-ui-header font-ui-header hover:brightness-110 transition-all"
      @click="emit('open-folder')"
    >
      <span class="material-symbols-outlined text-4.5!">folder_open</span>
      Open Folder
    </button>
  </div>
</template>
