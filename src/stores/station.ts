import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Station, FilterState } from '@/types'
import { stationService } from '@/services'

export const useStationStore = defineStore('station', () => {
  const stations = ref<Station[]>([])
  const loading = ref(false)
  const filter = ref<FilterState>({})
  const selectedIds = ref<string[]>([])

  const totalStations = computed(() => stations.value.length)
  const activeStations = computed(() => stations.value.filter(s => s.status === 'confirmed').length)
  const totalCapacity = computed(() => stations.value.reduce((sum, s) => sum + s.maxCapacity, 0))
  const currentTotalQueue = computed(() => stations.value.reduce((sum, s) => sum + s.currentQueueCount, 0))

  async function fetchStations() {
    loading.value = true
    try {
      stations.value = await stationService.getList(filter.value)
    } finally {
      loading.value = false
    }
  }

  async function createStation(data: Partial<Station>) {
    const newStation = await stationService.create(data)
    stations.value.unshift(newStation)
    return newStation
  }

  async function updateStation(id: string, data: Partial<Station>) {
    const updated = await stationService.update(id, data)
    const index = stations.value.findIndex(s => s.id === id)
    if (index !== -1) {
      stations.value[index] = updated
    }
    return updated
  }

  async function deleteStation(id: string) {
    await stationService.delete(id)
    stations.value = stations.value.filter(s => s.id !== id)
    selectedIds.value = selectedIds.value.filter(sid => sid !== id)
  }

  function getStationById(id: string): Station | undefined {
    return stations.value.find(s => s.id === id)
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
    selectedIds.value = stations.value.map(s => s.id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function updateFilter(newFilter: FilterState) {
    filter.value = { ...filter.value, ...newFilter }
  }

  return {
    stations,
    loading,
    filter,
    selectedIds,
    totalStations,
    activeStations,
    totalCapacity,
    currentTotalQueue,
    fetchStations,
    createStation,
    updateStation,
    deleteStation,
    getStationById,
    toggleSelection,
    selectAll,
    clearSelection,
    updateFilter
  }
})
