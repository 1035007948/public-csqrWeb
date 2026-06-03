import type {
  BusRoute,
  Station,
  QueueRecord,
  VehicleCapacity,
  TempBusRecord,
  DepartureSchedule,
  Feedback,
  StatusTransition,
  RuleConfig,
  ExceptionEvent,
  FilterState,
  BatchOperation,
  ImportResult
} from '@/types'
import { v4 as uuidv4 } from 'uuid'
import dayjs from 'dayjs'
import * as storage from './storage'

class BusRouteService {
  async getList(filter?: FilterState): Promise<BusRoute[]> {
    let routes = await storage.getAll<BusRoute>('busRoutes')

    if (filter?.keyword) {
      routes = routes.filter(r =>
        r.name.includes(filter.keyword) ||
        r.routeCode.includes(filter.keyword) ||
        r.startStation.includes(filter.keyword) ||
        r.endStation.includes(filter.keyword)
      )
    }

    if (filter?.status && filter.status.length > 0) {
      routes = routes.filter(r => filter.status!.includes(r.status))
    }

    if (filter?.sortBy) {
      routes.sort((a, b) => {
        const aVal = (a as any)[filter.sortBy!]
        const bVal = (b as any)[filter.sortBy!]
        if (filter.sortOrder === 'desc') {
          return bVal > aVal ? 1 : -1
        }
        return aVal > bVal ? 1 : -1
      })
    }

    return routes
  }

  async getById(id: string): Promise<BusRoute | null> {
    return storage.getById<BusRoute>('busRoutes', id)
  }

  async create(data: Partial<BusRoute>): Promise<BusRoute> {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const route: BusRoute = {
      id: uuidv4(),
      code: `BR${Date.now()}`,
      name: data.name || '',
      status: data.status || 'draft',
      responsiblePerson: data.responsiblePerson || '',
      createdAt: now,
      updatedAt: now,
      remarks: data.remarks,
      batchId: data.batchId,
      routeCode: data.routeCode || `R${Date.now().toString().slice(-6)}`,
      startStation: data.startStation || '',
      endStation: data.endStation || '',
      totalStations: data.totalStations || 5,
      estimatedTime: data.estimatedTime || 30,
      capacity: data.capacity || 45,
      currentLoadRate: data.currentLoadRate || 0,
      scheduleTimes: data.scheduleTimes || []
    }

    await storage.save('busRoutes', route)
    return route
  }

  async update(id: string, data: Partial<BusRoute>): Promise<BusRoute> {
    const existing = await this.getById(id)
    if (!existing) throw new Error('线路不存在')

    const updated = {
      ...existing,
      ...data,
      updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss')
    }

    await storage.save('busRoutes', updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await storage.remove('busRoutes', id)
  }

  async batchOperation(operation: BatchOperation): Promise<void> {
    for (const id of operation.ids) {
      if (operation.action === 'delete') {
        await this.delete(id)
      } else if (operation.action === 'status_change' && operation.targetStatus) {
        await this.update(id, { status: operation.targetStatus })
      }
    }
  }
}

class StationService {
  async getList(filter?: FilterState): Promise<Station[]> {
    let stations = await storage.getAll<Station>('stations')

    if (filter?.keyword) {
      stations = stations.filter(s =>
        s.name.includes(filter.keyword) ||
        s.stationCode.includes(filter.keyword) ||
        s.location.includes(filter.keyword)
      )
    }

    if (filter?.status && filter.status.length > 0) {
      stations = stations.filter(s => filter.status!.includes(s.status))
    }

    return stations
  }

  async getById(id: string): Promise<Station | null> {
    return storage.getById<Station>('stations', id)
  }

  async create(data: Partial<Station>): Promise<Station> {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const station: Station = {
      id: uuidv4(),
      code: `ST${Date.now()}`,
      name: data.name || '',
      status: data.status || 'draft',
      responsiblePerson: data.responsiblePerson || '',
      createdAt: now,
      updatedAt: now,
      remarks: data.remarks,
      batchId: data.batchId,
      stationCode: data.stationCode || `S${Date.now().toString().slice(-6)}`,
      location: data.location || '',
      latitude: data.latitude,
      longitude: data.longitude,
      maxCapacity: data.maxCapacity || 100,
      currentQueueCount: data.currentQueueCount || 0,
      averageWaitTime: data.averageWaitTime || 0,
      routeIds: data.routeIds || []
    }

    await storage.save('stations', station)
    return station
  }

  async update(id: string, data: Partial<Station>): Promise<Station> {
    const existing = await this.getById(id)
    if (!existing) throw new Error('站点不存在')

    const updated = {
      ...existing,
      ...data,
      updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss')
    }

    await storage.save('stations', updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await storage.remove('stations', id)
  }
}

class QueueRecordService {
  async getList(filter?: FilterState): Promise<QueueRecord[]> {
    let records = await storage.getAll<QueueRecord>('queueRecords')

    if (filter?.routeId) {
      records = records.filter(r => r.routeId === filter.routeId)
    }

    if (filter?.stationId) {
      records = records.filter(r => r.stationId === filter.stationId)
    }

    if (filter?.dateRange) {
      records = records.filter(r => {
        const date = dayjs(r.timestamp)
        return date.isAfter(filter.dateRange![0]) && date.isBefore(filter.dateRange![1])
      })
    }

    if (filter?.sortBy === 'timestamp') {
      records.sort((a, b) =>
        filter.sortOrder === 'desc'
          ? dayjs(b.timestamp).valueOf() - dayjs(a.timestamp).valueOf()
          : dayjs(a.timestamp).valueOf() - dayjs(b.timestamp).valueOf()
      )
    }

    return records
  }

  async getById(id: string): Promise<QueueRecord | null> {
    return storage.getById<QueueRecord>('queueRecords', id)
  }

  async create(data: Partial<QueueRecord>): Promise<QueueRecord> {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const record: QueueRecord = {
      id: uuidv4(),
      code: `QR${Date.now()}`,
      name: `${data.stationName || ''}排队记录-${now}`,
      status: data.status || 'confirmed',
      responsiblePerson: data.responsiblePerson || '',
      createdAt: now,
      updatedAt: now,
      remarks: data.remarks,
      batchId: data.batchId,
      recordCode: data.recordCode || `QR${Date.now().toString().slice(-6)}`,
      stationId: data.stationId || '',
      stationName: data.stationName || '',
      routeId: data.routeId || '',
      routeName: data.routeName || '',
      queueCount: data.queueCount || 0,
      timestamp: data.timestamp || now,
      peakHour: data.peakHour || false,
      predictedCount: data.predictedCount || 0,
      actualCount: data.actualCount || data.queueCount || 0,
      evidenceImages: data.evidenceImages
    }

    await storage.save('queueRecords', record)
    return record
  }

  async update(id: string, data: Partial<QueueRecord>): Promise<QueueRecord> {
    const existing = await this.getById(id)
    if (!existing) throw new Error('记录不存在')

    const updated = {
      ...existing,
      ...data,
      updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss')
    }

    await storage.save('queueRecords', updated)
    return updated
  }

  async delete(id: string): Promise<void> {
    await storage.remove('queueRecords', id)
  }

  validateConsistency(record: Partial<QueueRecord>): { valid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!record.stationId) errors.push('缺少候车站点ID')
    if (!record.routeId) errors.push('缺少班车线路ID')
    if (!record.queueCount && record.queueCount !== 0) errors.push('缺少排队人数')
    if (!record.timestamp) errors.push('缺少记录时间戳')

    return {
      valid: errors.length === 0,
      errors
    }
  }
}

class TempBusService {
  async getList(filter?: FilterState): Promise<TempBusRecord[]> {
    let records = await storage.getAll<TempBusRecord>('tempBusRecords')

    if (filter?.status) {
      records = records.filter(r => filter.status!.includes(r.status as any))
    }

    if (filter?.keyword) {
      records = records.filter(r =>
        r.tempBusCode.includes(filter.keyword!) ||
        r.reason.includes(filter.keyword!)
      )
    }

    return records.sort((a, b) =>
      dayjs(b.requestTime).valueOf() - dayjs(a.requestTime).valueOf()
    )
  }

  async getById(id: string): Promise<TempBusRecord | null> {
    return storage.getById<TempBusRecord>('tempBusRecords', id)
  }

  async create(data: Partial<TempBusRecord>): Promise<TempBusRecord> {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const record: TempBusRecord = {
      id: uuidv4(),
      code: `TB${Date.now()}`,
      name: `临时加车申请-${data.originalRouteId || ''}-${now}`,
      status: 'requested',
      responsiblePerson: data.responsiblePerson || '',
      createdAt: now,
      updatedAt: now,
      remarks: data.remarks,
      batchId: data.batchId,
      tempBusCode: data.tempBusCode || `TB${Date.now().toString().slice(-6)}`,
      originalRouteId: data.originalRouteId || '',
      reason: data.reason || '',
      requestTime: now,
      scheduledDeparture: data.scheduledDeparture || '',
      addedCapacity: data.addedCapacity || 45,
      priority: data.priority || 'medium'
    }

    await storage.save('tempBusRecords', record)
    return record
  }

  async approve(id: string, approver: string): Promise<TempBusRecord> {
    const existing = await this.getById(id)
    if (!existing) throw new Error('加车记录不存在')

    const updated = {
      ...existing,
      status: 'approved' as const,
      approvedBy: approver,
      approvedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss')
    }

    await storage.save('tempBusRecords', updated)
    return updated
  }

  async dispatch(id: string): Promise<TempBusRecord> {
    const existing = await this.getById(id)
    if (!existing) throw new Error('加车记录不存在')

    const updated = {
      ...existing,
      status: 'dispatched' as const,
      actualDeparture: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss')
    }

    await storage.save('tempBusRecords', updated)
    return updated
  }

  async complete(id: string): Promise<TempBusRecord> {
    return this.update(id, { status: 'completed' })
  }

  async update(id: string, data: Partial<TempBusRecord>): Promise<TempBusRecord> {
    const existing = await this.getById(id)
    if (!existing) throw new Error('加车记录不存在')

    const updated = {
      ...existing,
      ...data,
      updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss')
    }

    await storage.save('tempBusRecords', updated)
    return updated
  }

  calculateAddBusRecommendation(
    queueCount: number,
    vehicleCapacity: number,
    intervalMinutes: number,
    historicalLoadRate: number
  ): { shouldAddBus: boolean; recommendedCount: number; reason: string } {
    const overloadThreshold = vehicleCapacity * 0.9
    const isOverloaded = queueCount > overloadThreshold
    const expectedWaitTime = Math.ceil(queueCount / vehicleCapacity) * intervalMinutes

    let recommendedCount = 0
    let reason = ''

    if (isOverloaded) {
      const excessPassengers = queueCount - vehicleCapacity
      recommendedCount = Math.ceil(excessPassengers / vehicleCapacity)
      reason = `当前排队${queueCount}人，超出容量${vehicleCapacity}人的90%阈值，预计等待时间${expectedWaitTime}分钟，建议增加${recommendedCount}辆车`
    } else if (historicalLoadRate > 0.85) {
      recommendedCount = 1
      reason = `历史满载率${(historicalLoadRate * 100).toFixed(1)}%超过85%，预防性建议增加1辆车`
    } else {
      reason = `当前排队${queueCount}人，满载率正常，无需加车`
    }

    return {
      shouldAddBus: recommendedCount > 0,
      recommendedCount,
      reason
    }
  }
}

class ExceptionService {
  async getList(filter?: FilterState): Promise<ExceptionEvent[]> {
    let events = await storage.getAll<ExceptionEvent>('exceptionEvents')

    if (filter?.status) {
      events = events.filter(e => filter.status!.includes(e.status as any))
    }

    if (filter?.keyword) {
      events = events.filter(e =>
        e.exceptionCode.includes(filter.keyword!) ||
        e.eventType.includes(filter.keyword!)
      )
    }

    return events.sort((a, b) => {
      const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 }
      return severityOrder[b.severity] - severityOrder[a.severity]
    })
  }

  async getById(id: string): Promise<ExceptionEvent | null> {
    return storage.getById<ExceptionEvent>('exceptionEvents', id)
  }

  async create(data: Partial<ExceptionEvent>): Promise<ExceptionEvent> {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const event: ExceptionEvent = {
      id: uuidv4(),
      code: `EX${Date.now()}`,
      name: `异常事件-${data.eventType || ''}-${now}`,
      status: 'open',
      responsiblePerson: data.responsiblePerson || '',
      createdAt: now,
      updatedAt: now,
      remarks: data.remarks,
      batchId: data.batchId,
      exceptionCode: data.exceptionCode || `EX${Date.now().toString().slice(-6)}`,
      eventType: data.eventType || 'over_capacity',
      severity: data.severity || 'medium',
      sourceEntity: data.sourceEntity || '',
      sourceEntityId: data.sourceEntityId || '',
      triggerField: data.triggerField || '',
      threshold: data.threshold || 0,
      actualValue: data.actualValue || 0,
      assignee: data.assignee || '',
      deadline: data.deadline || ''
    }

    await storage.save('exceptionEvents', event)
    return event
  }

  async update(id: string, data: Partial<ExceptionEvent>): Promise<ExceptionEvent> {
    const existing = await this.getById(id)
    if (!existing) throw new Error('异常事件不存在')

    const updated = {
      ...existing,
      ...data,
      updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss')
    }

    await storage.save('exceptionEvents', updated)
    return updated
  }

  async resolve(id: string, resolution: string): Promise<ExceptionEvent> {
    return this.update(id, {
      status: 'resolved',
      resolvedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      resolution
    })
  }

  checkOverCapacity(
    queueCount: number,
    capacity: number,
    threshold: number = 0.9
  ): { isOverCapacity: boolean; excessCount: number; percentage: number } {
    const maxAllowed = capacity * threshold
    const isOverCapacity = queueCount > maxAllowed
    const excessCount = Math.max(0, queueCount - maxAllowed)
    const percentage = (queueCount / capacity) * 100

    return { isOverCapacity, excessCount, percentage }
  }
}

class StatusTransitionService {
  async getByEntity(entityType: string, entityId: string): Promise<StatusTransition[]> {
    const allTransitions = await storage.getAll<StatusTransition>('statusTransitions')
    return allTransitions.filter(t =>
      t.entityType === entityType && t.entityId === entityId
    ).sort((a, b) =>
      dayjs(a.operationTime).valueOf() - dayjs(b.operationTime).valueOf()
    )
  }

  async create(transition: Omit<StatusTransition, 'id' | 'code' | 'createdAt' | 'updatedAt'>): Promise<StatusTransition> {
    const now = dayjs().format('YYYY-MM-DD HH:mm:ss')
    const record: StatusTransition = {
      ...transition,
      id: uuidv4(),
      code: `ST${Date.now()}`,
      createdAt: now,
      updatedAt: now
    }

    await storage.save('statusTransitions', record)
    return record
  }

  getValidNextTransitions(currentStatus: string): StatusType[] {
    const transitions: Record<string, StatusType[]> = {
      draft: ['pending_review', 'archived'],
      pending_review: ['pending_supplement', 'confirmed', 'rejected'],
      pending_supplement: ['pending_review', 'rejected'],
      confirmed: ['archived'],
      rejected: ['draft', 'pending_review'],
      archived: []
    }

    return transitions[currentStatus] || []
  }
}

class DataService {
  async exportJSON(): Promise<string> {
    const data = await storage.exportAllData()
    return JSON.stringify(data, null, 2)
  }

  async importJSON(jsonString: string): Promise<{ success: boolean; message: string }> {
    try {
      const data = JSON.parse(jsonString)

      for (const [storeName, items] of Object.entries(data)) {
        if (Array.isArray(items) && items.length > 0) {
          await storage.saveBatch(storeName, items)
        }
      }

      return { success: true, message: '数据导入成功' }
    } catch (error) {
      return { success: true, message: `导入失败: ${error}` }
    }
  }

  async exportCSV(entityType: string): Promise<string> {
    let data: any[] = []

    switch (entityType) {
      case 'routes':
        data = await storage.getAll('busRoutes')
        break
      case 'stations':
        data = await storage.getAll('stations')
        break
      case 'queue':
        data = await storage.getAll('queueRecords')
        break
      default:
        throw new Error(`不支持的导出类型: ${entityType}`)
    }

    if (data.length === 0) return ''

    const headers = Object.keys(data[0])
    const csvContent = [
      headers.join(','),
      ...data.map(row =>
        headers.map(header => `"${row[header] || ''}"`).join(',')
      )
    ].join('\n')

    return csvContent
  }

  parseCSV(csvString: string): ImportResult {
    const lines = csvString.split('\n').filter(line => line.trim())
    if (lines.length < 2) {
      return {
        success: false,
        totalRows: 0,
        successCount: 0,
        errorCount: 1,
        errors: [{ row: 0, field: 'file', message: 'CSV文件格式错误或无有效数据行' }],
        data: []
      }
    }

    const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim())
    const errors: Array<{ row: number, field: string, message: string }> = []
    const validData: any[] = []

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.replace(/"/g, '').trim())
      const rowObj: any = {}

      headers.forEach((header, index) => {
        rowObj[header] = values[index] || ''
      })

      if (!rowObj.name || rowObj.name.trim() === '') {
        errors.push({
          row: i + 1,
          field: 'name',
          message: '名称字段不能为空'
        })
        continue
      }

      validData.push(rowObj)
    }

    return {
      success: errors.length === 0,
      totalRows: lines.length - 1,
      successCount: validData.length,
      errorCount: errors.length,
      errors,
      data: validData
    }
  }

  async resetAllData(): Promise<void> {
    const stores = [
      'busRoutes', 'stations', 'queueRecords', 'vehicleCapacities',
      'tempBusRecords', 'departureSchedules', 'feedbacks',
      'statusTransitions', 'ruleConfigs', 'exceptionEvents'
    ]

    for (const store of stores) {
      await storage.clearStore(store)
    }
  }
}

export const busRouteService = new BusRouteService()
export const stationService = new StationService()
export const queueRecordService = new QueueRecordService()
export const tempBusService = new TempBusService()
export const exceptionService = new ExceptionService()
export const statusTransitionService = new StatusTransitionService()
export const dataService = new DataService()
