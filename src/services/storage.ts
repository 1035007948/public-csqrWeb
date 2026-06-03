const DB_NAME = 'CampusBusWorkbench'
const DB_VERSION = 1

let db: IDBDatabase | null = null

export function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db)
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)

    request.onsuccess = () => {
      db = request.result
      resolve(db)
    }

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result

      if (!database.objectStoreNames.contains('busRoutes')) {
        database.createObjectStore('busRoutes', { keyPath: 'id' })
      }
      if (!database.objectStoreNames.contains('stations')) {
        database.createObjectStore('stations', { keyPath: 'id' })
      }
      if (!database.objectStoreNames.contains('queueRecords')) {
        database.createObjectStore('queueRecords', { keyPath: 'id' })
      }
      if (!database.objectStoreNames.contains('vehicleCapacities')) {
        database.createObjectStore('vehicleCapacities', { keyPath: 'id' })
      }
      if (!database.objectStoreNames.contains('tempBusRecords')) {
        database.createObjectStore('tempBusRecords', { keyPath: 'id' })
      }
      if (!database.objectStoreNames.contains('departureSchedules')) {
        database.createObjectStore('departureSchedules', { keyPath: 'id' })
      }
      if (!database.objectStoreNames.contains('feedbacks')) {
        database.createObjectStore('feedbacks', { keyPath: 'id' })
      }
      if (!database.objectStoreNames.contains('statusTransitions')) {
        database.createObjectStore('statusTransitions', { keyPath: 'id' })
      }
      if (!database.objectStoreNames.contains('ruleConfigs')) {
        database.createObjectStore('ruleConfigs', { keyPath: 'id' })
      }
      if (!database.objectStoreNames.contains('exceptionEvents')) {
        database.createObjectStore('exceptionEvents', { keyPath: 'id' })
      }
    }
  })
}

export async function getAll<T>(storeName: string): Promise<T[]> {
  const database = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly')
    const store = transaction.objectStore(storeName)
    const request = store.getAll()

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result as T[])
  })
}

export async function getById<T>(storeName: string, id: string): Promise<T | null> {
  const database = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readonly')
    const store = transaction.objectStore(storeName)
    const request = store.get(id)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result as T || null)
  })
}

export async function save<T>(storeName: string, data: T): Promise<void> {
  const database = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)
    const request = store.put(data)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve()
  })
}

export async function saveBatch<T>(storeName: string, data: T[]): Promise<void> {
  const database = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)

    data.forEach(item => {
      store.put(item)
    })

    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
  })
}

export async function remove(storeName: string, id: string): Promise<void> {
  const database = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)
    const request = store.delete(id)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve()
  })
}

export async function clearStore(storeName: string): Promise<void> {
  const database = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(storeName, 'readwrite')
    const store = transaction.objectStore(storeName)
    const request = store.clear()

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve()
  })
}

export async function exportAllData(): Promise<Record<string, any[]>> {
  const stores = [
    'busRoutes', 'stations', 'queueRecords', 'vehicleCapacities',
    'tempBusRecords', 'departureSchedules', 'feedbacks',
    'statusTransitions', 'ruleConfigs', 'exceptionEvents'
  ]

  const result: Record<string, any[]> = {}
  for (const store of stores) {
    result[store] = await getAll(store)
  }

  return result
}

export async function importAllData(data: Record<string, any[]>): Promise<void> {
  for (const [storeName, items] of Object.entries(data)) {
    if (items && items.length > 0) {
      await saveBatch(storeName, items)
    }
  }
}
