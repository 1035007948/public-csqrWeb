import { ref, onMounted, onUnmounted } from 'vue'

export function useLocalStorage<T>(key: string, defaultValue: T) {
  const data = ref<T>(defaultValue)

  onMounted(() => {
    const stored = localStorage.getItem(key)
    if (stored) {
      try {
        data.value = JSON.parse(stored)
      } catch (error) {
        console.error(`Error parsing localStorage key "${key}":`, error)
      }
    }
  })

  function save(newValue: T) {
    data.value = newValue
    localStorage.setItem(key, JSON.stringify(newValue))
  }

  function clear() {
    data.value = defaultValue
    localStorage.removeItem(key)
  }

  return { data, save, clear }
}

export function useKeyboardShortcuts(shortcuts: Array<{
  key: string
  ctrlKey?: boolean
  shiftKey?: boolean
  handler: () => void
}>) {
  onMounted(() => {
    window.addEventListener('keydown', handleKeyDown)
  })

  onUnmounted(() => {
    window.removeEventListener('keydown', handleKeyDown)
  })

  function handleKeyDown(e: KeyboardEvent) {
    for (const shortcut of shortcuts) {
      if (
        e.key.toLowerCase() === shortcut.key.toLowerCase() &&
        !!e.ctrlKey === !!shortcut.ctrlKey &&
        !!e.shiftKey === !!shortcut.shiftKey
      ) {
        e.preventDefault()
        shortcut.handler()
        break
      }
    }
  }
}

export function useAsyncState<T>(
  asyncFn: () => Promise<T>,
  initialState: T
) {
  const data = ref<T>(initialState)
  const loading = ref(false)
  const error = ref<Error | null>(null)

  async function execute() {
    loading.value = true
    error.value = null

    try {
      data.value = await asyncFn()
    } catch (err) {
      error.value = err as Error
    } finally {
      loading.value = false
    }
  }

  return { data, loading, error, execute }
}

export function usePagination(fetchFn: (page: number, pageSize: number) => Promise<any>) {
  const currentPage = ref(1)
  const pageSize = ref(10)
  const total = ref(0)
  const loading = ref(false)

  async function loadPage(page?: number) {
    if (page) currentPage.value = page
    loading.value = true

    try {
      const result = await fetchFn(currentPage.value, pageSize.value)
      total = result.total || 0
      return result.data || []
    } finally {
      loading.value = false
    }
  }

  function reset() {
    currentPage.value = 1
    total.value = 0
  }

  return { currentPage, pageSize, total, loading, loadPage, reset }
}

export function useConfirm(message: string, title = '确认操作') {
  return new Promise<boolean>((resolve) => {
    const confirmed = window.confirm(`${title}\n\n${message}`)
    resolve(confirmed)
  })
}

export function useDraggable(containerRef: Ref<HTMLElement | null>) {
  const isDragging = ref(false)
  const position = ref({ x: 0, y: 0 })

  function onMouseDown(e: MouseEvent) {
    if (!containerRef.value) return

    isDragging.value = true
    const rect = containerRef.value.getBoundingClientRect()
    position.value = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    }

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
  }

  function onMouseMove(e: MouseEvent) {
    if (!isDragging.value) return
    // Handle drag logic here
  }

  function onMouseUp() {
    isDragging.value = false
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup', onMouseUp)
  }

  onMounted(() => {
    containerRef.value?.addEventListener('mousedown', onMouseDown)
  })

  onUnmounted(() => {
    containerRef.value?.removeEventListener('mousedown', onMouseDown)
  })

  return { isDragging, position }
}

import type { Ref } from 'vue'
