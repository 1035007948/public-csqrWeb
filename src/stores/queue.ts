import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { QueueRecord, FilterState } from '@/types'
import { queueRecordService } from '@/services'

export const useQueueStore = defineStore('queue', () => {
  const records = ref<QueueRecord[]>([])
  const loading = ref(false)
  const filter = ref<FilterState>({})
  const selectedIds = ref<string[]>([])

  const totalRecords = computed(() => records.value.length)
  const peakHourRecords = computed(() => records.value.filter(r => r.peakHour).length)
  const averageQueueCount = computed(() => {
    if (records.value.length === 0) return 0
    return Math.round(records.value.reduce((sum, r) => sum + r.queueCount, 0) / records.value.length)
  })
  const maxQueueCount = computed(() => Math.max(...records.value.map(r => r.queueCount), 0))

  async function fetchRecords() {
    loading.value = true
    try {
      records.value = await queueRecordService.getList(filter.value)
    } finally {
      loading.value = false
    }
  }

  async function createRecord(data: Partial<QueueRecord>) {
    const validation = queueRecordService.validateConsistency(data)
    if (!validation.valid) {
      throw new Error(validation.errors.join('; '))
    }

    const status = validation.valid ? 'confirmed' : 'draft'
    const newRecord = await queueRecordService.create({ ...data, status })
    records.value.unshift(newRecord)
    return newRecord
  }

  async function updateRecord(id: string, data: Partial<QueueRecord>) {
    const updated = await queueRecordService.update(id, data)
    const index = records.value.findIndex(r => r.id === id)
    if (index !== -1) {
      records.value[index] = updated
    }
    return updated
  }

  async function deleteRecord(id: string) {
    await queueRecordService.delete(id)
    records.value = records.value.filter(r => r.id !== id)
    selectedIds.value = selectedIds.value.filter(sid => sid !== id)
  }

  function validateRecord(record: Partial<QueueRecord>) {
    return queueRecordService.validateConsistency(record)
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
    peakHourRecords,
    averageQueueCount,
    maxQueueCount,
    fetchRecords,
    createRecord,
    updateRecord,
    deleteRecord,
    validateRecord,
    toggleSelection,
    selectAll,
    clearSelection,
    updateFilter
  }
})
