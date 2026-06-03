import { describe, it, expect } from 'vitest'
import { exceptionService } from '@/services'

describe('ExceptionService - 异常检测规则', () => {
  describe('checkOverCapacity', () => {
    it('应该检测到超载情况当排队人数超过阈值', () => {
      const result = exceptionService.checkOverCapacity(185, 150, 0.9)

      expect(result.isOverCapacity).toBe(true)
      expect(result.excessCount).toBeGreaterThan(0)
      expect(result.percentage).toBeGreaterThan(90)
    })

    it('不应该报告超载当排队人数在正常范围内', () => {
      const result = exceptionService.checkOverCapacity(120, 150, 0.9)

      expect(result.isOverCapacity).toBe(false)
      expect(result.excessCount).toBe(0)
    })

    it('应该使用默认阈值90%当未提供时', () => {
      const result = exceptionService.checkOverCapacity(140, 150)

      expect(result.threshold).toBe(135) // 150 * 0.9
    })

    it('应该正确计算超载数量', () => {
      const capacity = 100
      const threshold = 0.9
      const queueCount = 95

      const result = exceptionService.checkOverCapacity(queueCount, capacity, threshold)

      const maxAllowed = capacity * threshold
      expect(result.excessCount).toBe(Math.max(0, queueCount - maxAllowed))
    })

    it('应该正确计算使用百分比', () => {
      const result = exceptionService.checkOverCapacity(75, 100, 1.0)

      expect(result.percentage).toBe(75)
    })
  })
})
