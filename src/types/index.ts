export type StatusType = 'draft' | 'pending_review' | 'pending_supplement' | 'confirmed' | 'archived' | 'rejected'

export type RoleType = 'dispatcher' | 'logistics' | 'volunteer' | 'admin'

export interface BaseEntity {
  id: string
  code: string
  name: string
  status: StatusType
  responsiblePerson: string
  createdAt: string
  updatedAt: string
  remarks?: string
  batchId?: string
}

export interface BusRoute extends BaseEntity {
  routeCode: string
  startStation: string
  endStation: string
  totalStations: number
  estimatedTime: number
  capacity: number
  currentLoadRate: number
  scheduleTimes: string[]
}

export interface Station extends BaseEntity {
  stationCode: string
  location: string
  latitude?: number
  longitude?: number
  maxCapacity: number
  currentQueueCount: number
  averageWaitTime: number
  routeIds: string[]
}

export interface QueueRecord extends BaseEntity {
  recordCode: string
  stationId: string
  stationName: string
  routeId: string
  routeName: string
  queueCount: number
  timestamp: string
  peakHour: boolean
  predictedCount: number
  actualCount: number
  evidenceImages?: string[]
}

export interface VehicleCapacity extends BaseEntity {
  vehicleCode: string
  vehicleType: string
  maxCapacity: number
  currentOccupancy: number
  loadRate: number
  assignedRouteId: string
  currentStatus: 'idle' | 'loading' | 'running' | 'maintenance'
}

export interface TempBusRecord extends BaseEntity {
  tempBusCode: string
  originalRouteId: string
  reason: string
  requestTime: string
  approvedBy?: string
  approvedAt?: string
  scheduledDeparture: string
  actualDeparture?: string
  addedCapacity: number
  priority: 'low' | 'medium' | 'high' | 'urgent'
  status: 'requested' | 'approved' | 'dispatched' | 'completed' | 'cancelled'
}

export interface DepartureSchedule extends BaseEntity {
  scheduleCode: string
  routeId: string
  routeName: string
  plannedTime: string
  actualTime?: string
  delayMinutes: number
  vehicleId: string
  passengerCount: number
  loadRate: number
  status: 'scheduled' | 'departed' | 'delayed' | 'cancelled'
}

export interface Feedback extends BaseEntity {
  feedbackCode: string
  userId: string
  routeId: string
  stationId: string
  rating: number
  waitTime: number
  comment: string
  category: 'queue_time' | 'capacity' | 'service' | 'other'
}

export interface StatusTransition extends BaseEntity {
  transitionCode: string
  entityType: string
  entityId: string
  fromStatus: StatusType
  toStatus: StatusType
  reason?: string
  operator: string
  operationTime: string
}

export interface RuleConfig extends BaseEntity {
  ruleCode: string
  ruleType: 'auto_add_bus' | 'capacity_alert' | 'queue_prediction' | 'schedule_adjust'
  conditions: Record<string, any>
  actions: Record<string, any>
  priority: number
  enabled: boolean
  lastTriggered?: string
  triggerCount: number
}

export interface ExceptionEvent extends BaseEntity {
  exceptionCode: string
  eventType: 'over_capacity' | 'long_wait' | 'vehicle_breakdown' | 'schedule_delay' | 'data_inconsistency'
  severity: 'low' | 'medium' | 'high' | 'critical'
  sourceEntity: string
  sourceEntityId: string
  triggerField: string
  threshold: number
  actualValue: number
  assignee: string
  deadline: string
  resolvedAt?: string
  resolution?: string
  status: 'open' | 'in_progress' | 'resolved' | 'escalated'
}

export interface FilterState {
  status?: StatusType[]
  dateRange?: [string, string]
  keyword?: string
  routeId?: string
  stationId?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface BatchOperation {
  ids: string[]
  action: 'approve' | 'reject' | 'archive' | 'delete' | 'status_change'
  targetStatus?: StatusType
  reason?: string
}

export interface ImportResult {
  success: boolean
  totalRows: number
  successCount: number
  errorCount: number
  errors: Array<{ row: number, field: string, message: string }>
  data: any[]
}
