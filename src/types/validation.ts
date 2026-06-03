import { z } from 'zod'

export const busRouteSchema = z.object({
  name: z.string().min(2, '线路名称至少2个字符').max(50),
  routeCode: z.string().min(3, '线路编号格式不正确'),
  startStation: z.string().min(1, '请输入起点站'),
  endStation: z.string().min(1, '请输入终点站'),
  totalStations: z.number().min(1, '站点数不能小于1'),
  estimatedTime: z.number().min(5, '预计时间不能少于5分钟'),
  capacity: z.number().min(10, '容量不能小于10人'),
  responsiblePerson: z.string().min(1, '请指定负责人')
})

export const stationSchema = z.object({
  name: z.string().min(2, '站点名称至少2个字符').max(50),
  stationCode: z.string().min(3, '站点编号格式不正确'),
  location: z.string().min(1, '请输入站点位置'),
  maxCapacity: z.number().min(10, '最大容量不能小于10'),
  responsiblePerson: z.string().min(1, '请指定负责人')
})

export const queueRecordSchema = z.object({
  stationId: z.string().min(1, '请选择候车站点'),
  routeId: z.string().min(1, '请选择班车线路'),
  queueCount: z.number().int().min(0, '排队人数不能为负数').max(500, '排队人数超出合理范围'),
  timestamp: z.string().min(1, '请选择记录时间'),
  predictedCount: z.number().int().min(0).optional()
})

export const tempBusSchema = z.object({
  originalRouteId: z.string().min(1, '请选择原线路'),
  reason: z.string().min(5, '加车原因至少5个字符').max(200),
  addedCapacity: z.number().min(10, '增加容量不能小于10人'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  scheduledDeparture: z.string().min(1, '请选择计划发车时间')
})

export const exceptionSchema = z.object({
  eventType: z.enum(['over_capacity', 'long_wait', 'vehicle_breakdown', 'schedule_delay', 'data_inconsistency']),
  severity: z.enum(['low', 'medium', 'high', 'critical']),
  sourceEntityId: z.string().min(1, '请选择关联实体'),
  triggerField: z.string().min(1, '请填写触发字段'),
  threshold: z.number().min(0),
  actualValue: z.number().min(0),
  assignee: z.string().min(1, '请指定处理人'),
  deadline: z.string().min(1, '请设置处理时限')
})

export const statusTransitionSchema = z.object({
  toStatus: z.enum(['draft', 'pending_review', 'pending_supplement', 'confirmed', 'archived', 'rejected']),
  reason: z.string().optional()
})

export type BusRouteFormData = z.infer<typeof busRouteSchema>
export type StationFormData = z.infer<typeof stationSchema>
export type QueueRecordFormData = z.infer<typeof queueRecordSchema>
export type TempBusFormData = z.infer<typeof tempBusSchema>
export type ExceptionFormData = z.infer<typeof exceptionSchema>
export type StatusTransitionFormData = z.infer<typeof statusTransitionSchema>
