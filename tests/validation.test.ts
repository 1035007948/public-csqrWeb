import { describe, it, expect } from 'vitest'
import { queueRecordService } from '@/services'

describe('QueueRecordService - 数据一致性校验规则', () => {
  describe('validateConsistency', () => {
    it('应该通过校验当所有必需字段都存在', () => {
      const record = {
        stationId: 'st001',
        routeId: 'br001',
        queueCount: 98,
        timestamp: '2024-01-20 08:00:00'
      }

      const result = queueRecordService.validateConsistency(record)

      expect(result.valid).toBe(true)
      expect(result.errors.length).toBe(0)
    })

    it('应该失败校验当缺少站点ID', () => {
      const record = {
        routeId: 'br001',
        queueCount: 98,
        timestamp: '2024-01-20 08:00:00'
      }

      const result = queueRecordService.validateConsistency(record)

      expect(result.valid).toBe(false)
      expect(result.errors.some(e => e.includes('站点'))).toBe(true)
    })

    it('应该失败校验当缺少线路ID', () => {
      const record = {
        stationId: 'st001',
        queueCount: 98,
        timestamp: '2024-01-20 08:00:00'
      }

      const result = queueRecordService.validateConsistency(record)

      expect(result.valid).toBe(false)
      expect(result.errors.some(e => e.includes('线路'))).toBe(true)
    })

    it('应该失败校验当缺少排队人数', () => {
      const record = {
        stationId: 'st001',
        routeId: 'br001',
        timestamp: '2024-01-20 08:00:00'
      }

      const result = queueRecordService.validateConsistency(record)

      expect(result.valid).toBe(false)
      expect(result.errors.some(e => e.includes('排队人数'))).toBe(true)
    })

    it('应该失败校验当缺少时间戳', () => {
      const record = {
        stationId: 'st001',
        routeId: 'br001',
        queueCount: 98
      }

      const result = queueRecordService.validateConsistency(record)

      expect(result.valid).toBe(false)
      expect(result.errors.some(e => e.includes('时间戳'))).toBe(true)
    })

    it('应该收集所有错误信息', () => {
      const record = {}

      const result = queueRecordService.validateConsistency(record)

      expect(result.valid).toBe(false)
      expect(result.errors.length).toBeGreaterThan(3)
    })
  })
})
