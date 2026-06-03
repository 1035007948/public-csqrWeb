import { defineStore } from 'pinia'
import { ref } from 'vue'

interface RecentOperation {
  id: string
  type: string
  description: string
  timestamp: string
  entityType?: string
  entityId?: string
}

export const useAppStore = defineStore('app', () => {
  const recentOperations = ref<RecentOperation[]>([])
  const isInitialized = ref(false)

  function addOperation(operation: Omit<RecentOperation, 'id' | 'timestamp'>) {
    recentOperations.value.unshift({
      ...operation,
      id: `op_${Date.now()}`,
      timestamp: new Date().toISOString()
    })

    if (recentOperations.value.length > 50) {
      recentOperations.value.pop()
    }
  }

  function clearOperations() {
    recentOperations.value = []
  }

  function setInitialized(value: boolean) {
    isInitialized.value = value
  }

  return {
    recentOperations,
    isInitialized,
    addOperation,
    clearOperations,
    setInitialized
  }
})
