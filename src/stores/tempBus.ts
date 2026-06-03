import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { TempBusRecord, FilterState } from '@/types'
import { tempBusService } from '@/services'

export const useTempBusStore = defineStore('tempBus', () => {
  const records = ref<TempBusRecord[]>([])
  const loading = ref(false)
  const filter = ref<FilterState>({})
  const selectedIds = ref<string[]>([])

  const totalRecords = computed(() => records.value.length)
  const pendingRecords = computed(() => records.value.filter(r => r.status === 'requested' || r.status === 'approved').length)
  const completedRecords = computed(() => records.value.filter(r => r.status === 'completed').length)
  const totalAddedCapacity = computed(() => records.value.filter(r => r.status === 'completed').reduce((sum, r) => sum + r.addedCapacity, 0))

  async function fetchRecords() {
    loading.value = true
    try {
      records.value = await tempBusService.getList(filter.value)
    } finally {
      loading.value = false
    }
  }

  async function createRecord(data: Partial<TempBusRecord>) {
    const newRecord = await tempBusService.create(data)
    records.value.unshift(newRecord)
    return newRecord
  }

  async function approveRecord(id: string, approver: string) {
    const updated = await tempBusService.approve(id, approver)
    const index = records.value.findIndex(r => r.id === id)
    if (index !== -1) {
      records.value[index] = updated
    }
    return updated
  }

  async function dispatchRecord(id: string) {
    const updated = await tempBusService.dispatch(id)
    const index = records.value.findIndex(r => r.id === id)
    if (index !== -1) {
      records.value[index] = updated
    }
    return updated
  }

  async function completeRecord(id: string) {
    const updated = await tempBusService.complete(id)
    const index = records.value.findIndex(r => r.id === id)
    if (index !== -1) {
      records.value[index] = updated
    }
    return updated
  }

  async function updateRecord(id: string, data: Partial<TempBusRecord>) {
    const updated = await tempBusService.update(id, data)
    const index = records.value.findIndex(r => r.id === id)
    if (index !== -1) {
      records.value[index] = updated
    }
    return updated
  }

  function calculateRecommendation(
    queueCount: number,
    vehicleCapacity: number,
    intervalMinutes: number,
    historicalLoadRate: number
  ) {
    return tempBusService.calculateAddBusRecommendation(
      queueCount,
      vehicleCapacity,
      intervalMinutes,
      historicalLoadRate
    )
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
    selectedIds.value = records.value.map(r => r.id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function updateFilter(newFilter: FilterState) {
    filter.value = { ...filter.value, ...newFilter }
  }

  return {
    records,
    loading,
    filter,
    selectedIds,
    totalRecords,
    pendingRecords,
    completedRecords,
    totalAddedCapacity,
    fetchRecords,
    createRecord,
    approveRecord,
    dispatchRecord,
    completeRecord,
    updateRecord,
    calculateRecommendation,
    toggleSelection,
    selectAll,
    clearSelection,
    updateFilter
  }
})
