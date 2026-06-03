import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { BusRoute, FilterState, BatchOperation } from '@/types'
import { busRouteService } from '@/services'

export const useBusRouteStore = defineStore('busRoute', () => {
  const routes = ref<BusRoute[]>([])
  const loading = ref(false)
  const filter = ref<FilterState>({})
  const selectedIds = ref<string[]>([])

  const totalRoutes = computed(() => routes.value.length)
  const confirmedRoutes = computed(() => routes.value.filter(r => r.status === 'confirmed').length)
  const pendingRoutes = computed(() => routes.value.filter(r => r.status === 'pending_review' || r.status === 'pending_supplement').length)

  async function fetchRoutes() {
    loading.value = true
    try {
      routes.value = await busRouteService.getList(filter.value)
    } finally {
      loading.value = false
    }
  }

  async function createRoute(data: Partial<BusRoute>) {
    const newRoute = await busRouteService.create(data)
    routes.value.unshift(newRoute)
    return newRoute
  }

  async function updateRoute(id: string, data: Partial<BusRoute>) {
    const updated = await busRouteService.update(id, data)
    const index = routes.value.findIndex(r => r.id === id)
    if (index !== -1) {
      routes.value[index] = updated
    }
    return updated
  }

  async function deleteRoute(id: string) {
    await busRouteService.delete(id)
    routes.value = routes.value.filter(r => r.id !== id)
    selectedIds.value = selectedIds.value.filter(sid => sid !== id)
  }

  async function batchOperation(operation: BatchOperation) {
    await busRouteService.batchOperation(operation)
    if (operation.action === 'delete') {
      routes.value = routes.value.filter(r => !operation.ids.includes(r.id))
      selectedIds.value = []
    } else if (operation.action === 'status_change') {
      for (const id of operation.ids) {
        const index = routes.value.findIndex(r => r.id === id)
        if (index !== -1 && operation.targetStatus) {
          routes.value[index].status = operation.targetStatus
        }
      }
    }
  }

  function toggleSelection(id: string) {
    const index = selectedIds.value.indexOf(id)
    if (index === -1) {
      selectedIds.value.push(id)
    } else {
      selectedIds.value.splice(index, 1)
    }
  }

  function selectAll() {
    selectedIds.value = routes.value.map(r => r.id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function updateFilter(newFilter: FilterState) {
    filter.value = { ...filter.value, ...newFilter }
  }

  function resetFilter() {
    filter.value = {}
  }

  return {
    routes,
    loading,
    filter,
    selectedIds,
    totalRoutes,
    confirmedRoutes,
    pendingRoutes,
    fetchRoutes,
    createRoute,
    updateRoute,
    deleteRoute,
    batchOperation,
    toggleSelection,
    selectAll,
    clearSelection,
    updateFilter,
    resetFilter
  }
})
