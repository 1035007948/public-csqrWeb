import { beforeAll, afterEach, afterAll } from 'vitest'

Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: (): boolean => true
  })
})

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

window.ResizeObserver = ResizeObserver

beforeAll(() => {
  console.log('Test environment initialized')
})

afterEach(() => {
  vi.clearAllMocks()
})

afterAll(() => {
  console.log('Tests completed')
})
