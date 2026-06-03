import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ExceptionEvent, FilterState } from '@/types'
import { exceptionService } from '@/services'

export const useExceptionStore = defineStore('exception', () => {
  const events = ref<ExceptionEvent[]>([])
  const loading = ref(false)
  const filter = ref<FilterState>({})

  const totalEvents = computed(() => events.value.length)
  const openEvents = computed(() => events.value.filter(e => e.status === 'open').length)
  const criticalEvents = computed(() => events.value.filter(e => e.severity === 'critical').length)
  const resolvedToday = computed(() => events.value.filter(e => e.status === 'resolved').length)

  async function fetchEvents() {
    loading.value = true
    try {
      events.value = await exceptionService.getList(filter.value)
    } finally {
      loading.value = false
    }
  }

  async function createEvent(data: Partial<ExceptionEvent>) {
    const newEvent = await exceptionService.create(data)
    events.value.unshift(newEvent)
    return newEvent
  }

  async function resolveEvent(id: string, resolution: string) {
    const updated = await exceptionService.resolve(id, resolution)
    const index = events.value.findIndex(e => e.id === id)
    if (index !== -1) {
      events.value[index] = updated
    }
    return updated
  }

  async function updateEvent(id: string, data: Partial<ExceptionEvent>) {
    const updated = await exceptionService.update(id, data)
    const index = events.value.findIndex(e => e.id === id)
    if (index !== -1) {
      events.value[index] = updated
    }
    return updated
  }

  function checkOverCapacity(queueCount: number, capacity: number, threshold?: number) {
    return exceptionService.checkOverCapacity(queueCount, capacity, threshold)
  }

  function updateFilter(newFilter: FilterState) {
    filter.value = { ...filter.value, ...newFilter }
  }

  return {
    events,
    loading,
    filter,
    totalEvents,
    openEvents,
    criticalEvents,
    resolvedToday,
    fetchEvents,
    createEvent,
    resolveEvent,
    updateEvent,
    checkOverCapacity,
    updateFilter
  }
})
