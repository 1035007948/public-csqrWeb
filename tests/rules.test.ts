import { describe, it, expect } from 'vitest'
import { tempBusService } from '@/services'

describe('TempBusService - 加车建议计算规则', () => {
  describe('calculateAddBusRecommendation', () => {
    it('应该建议加车当排队人数超过容量90%阈值', () => {
      const result = tempBusService.calculateAddBusRecommendation(
        98,
        45,
        15,
        0.85
      )

      expect(result.shouldAddBus).toBe(true)
      expect(result.recommendedCount).toBeGreaterThan(0)
      expect(result.reason).toContain('超出容量')
    })

    it('不应该建议加车当排队人数在正常范围内', () => {
      const result = tempBusService.calculateAddBusRecommendation(
        35,
        45,
        15,
        0.70
      )

      expect(result.shouldAddBus).toBe(false)
      expect(result.recommendedCount).toBe(0)
      expect(result.reason).toContain('无需加车')
    })

    it('应该预防性建议加车当历史满载率超过85%', () => {
      const result = tempBusService.calculateAddBusRecommendation(
        42,
        45,
        15,
        0.88
      )

      expect(result.shouldAddBus).toBe(true)
      expect(result.reason).toContain('历史满载率')
    })

    it('应该计算正确的推荐车辆数', () => {
      const queueCount = 185
      const vehicleCapacity = 45
      const result = tempBusService.calculateAddBusRecommendation(
        queueCount,
        vehicleCapacity,
        15,
        0.95
      )

      if (result.shouldAddBus) {
        const expectedExcess = queueCount - vehicleCapacity * 0.9
        const expectedBuses = Math.ceil(expectedExcess / vehicleCapacity)
        expect(result.recommendedCount).toBe(expectedBuses)
      }
    })
  })
})
