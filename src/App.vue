<template>
  <div id="app-container">
    <el-config-provider :locale="undefined">
      <router-view />
    </el-config-provider>
    <CommandPalette v-if="commandPaletteVisible" @close="closeCommandPalette" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import CommandPalette from './components/CommandPalette/CommandPalette.vue'

const commandPaletteVisible = ref(false)

const handleKeyDown = (e: KeyboardEvent) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault()
    commandPaletteVisible.value = true
  }
  if (e.key === 'Escape' && commandPaletteVisible.value) {
    commandPaletteVisible.value = false
  }
}

const closeCommandPalette = () => {
  commandPaletteVisible.value = false
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
})
</script>

<style>
#app-container {
  width: 100%;
  height: 100vh;
  overflow: hidden;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}
</style>
