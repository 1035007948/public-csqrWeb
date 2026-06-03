import { describe, it, expect, beforeEach } from 'vitest'
import {
  formatDate,
  formatDuration,
  formatPercentage,
  generateCode,
  calculateLoadRate,
  isPeakHour,
  validateRequired,
  validateRange,
  getStatusColor,
  getSeverityColor
} from '@/utils'

describe('Utils', () => {
  describe('formatDate', () => {
    it('should format date string correctly', () => {
      const result = formatDate('2024-01-20T08:00:00')
      expect(result).toBe('2024-01-20 08:00:00')
    })

    it('should use custom format when provided', () => {
      const result = formatDate('2024-01-20', 'YYYY/MM/DD')
      expect(result).toBe('2024/01/20')
    })
  })

  describe('formatDuration', () => {
    it('should format minutes correctly for less than an hour', () => {
      expect(formatDuration(30)).toBe('30分钟')
    })

    it('should format hours and minutes correctly', () => {
      expect(formatDuration(90)).toBe('1小时30分钟')
    })

    it('should handle exact hours', () => {
      expect(formatDuration(120)).toBe('2小时')
    })
  })

  describe('formatPercentage', () => {
    it('should convert decimal to percentage', () => {
      expect(formatPercentage(0.8765, 2)).toBe('87.65%')
    })

    it('should use default decimal places', () => {
      expect(formatPercentage(0.87)).toBe('87.0%')
    })
  })

  describe('generateCode', () => {
    it('should generate code with prefix', () => {
      const code = generateCode('BR')
      expect(code.startsWith('BR')).toBe(true)
      expect(code.length).toBeGreaterThan(2)
    })
  })

  describe('calculateLoadRate', () => {
    it('should calculate load rate correctly', () => {
      expect(calculateLoadRate(40, 50)).toBe(0.8)
    })

    it('should handle zero capacity', () => {
      expect(calculateLoadRate(100, 0)).toBe(0)
    })

    it('should not exceed 1 (100%)', () => {
      expect(calculateLoadRate(150, 100)).toBe(1)
    })
  })

  describe('isPeakHour', () => {
    it('should identify morning peak hours', () => {
      expect(isPeakHour(8)).toBe(true)
    })

    it('should identify lunch peak hours', () => {
      expect(isPeakHour(12)).toBe(true)
    })

    it('should identify evening peak hours', () => {
      expect(isPeakHour(18)).toBe(true)
    })

    it('should return false for non-peak hours', () => {
      expect(isPeakHour(14)).toBe(false)
      expect(isPeakHour(3)).toBe(false)
    })
  })

  describe('validateRequired', () => {
    it('should return null for valid values', () => {
      expect(validateRequired('test', '字段')).toBe(null)
      expect(validateRequired(0, '字段')).toBe(null)
      expect(validateRequired(false, '字段')).toBe(null)
    })

    it('should return error message for empty values', () => {
      const result = validateRequired('', '名称')
      expect(result).toContain('不能为空')
    })
  })

  describe('validateRange', () => {
    it('should return null for valid range', () => {
      expect(validateRange(50, 0, 100, '数值')).toBe(null)
    })

    it('should return error message for out of range value', () => {
      const result = validateRange(150, 0, 100, '数值')
      expect(result).toContain('必须在')
    })
  })

  describe('getStatusColor', () => {
    it('should return correct color for each status', () => {
      expect(getStatusColor('draft')).toBe('#909399')
      expect(getStatusColor('confirmed')).toBe('#67c23a')
      expect(getStatusColor('rejected')).toBe('#f56c6c')
    })
  })

  describe('getSeverityColor', () => {
    it('should return correct color for each severity', () => {
      expect(getSeverityColor('low')).toBe('#909399')
      expect(getSeverityColor('medium')).toBe('#e6a23c')
      expect(getSeverityColor('critical')).toBe('#e02020')
    })
  })
})
