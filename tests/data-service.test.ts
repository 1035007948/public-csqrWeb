import { describe, it, expect, beforeEach } from 'vitest'
import { dataService } from '@/services'

describe('DataService - 导入导出功能', () => {
  describe('parseCSV', () => {
    it('应该正确解析有效的CSV数据', () => {
      const csvContent = `name,code,status
测试线路1,R001,confirmed
测试线路2,R002,draft`

      const result = dataService.parseCSV(csvContent)

      expect(result.success).toBe(true)
      expect(result.totalRows).toBe(2)
      expect(result.successCount).toBe(2)
      expect(result.errorCount).toBe(0)
      expect(result.data.length).toBe(2)
      expect(result.data[0].name).toBe('测试线路1')
    })

    it('应该处理空CSV文件', () => {
      const csvContent = ''

      const result = dataService.parseCSV(csvContent)

      expect(result.success).toBe(false)
      expect(result.totalRows).toBe(0)
      expect(result.errorCount).toBe(1)
    })

    it('应该识别并报告缺失必填字段的行', () => {
      const csvContent = `name,code,status
有效记录,R001,confirmed
,R002,draft`

      const result = dataService.parseCSV(csvContent)

      expect(result.successCount).toBe(1)
      expect(result.errorCount).toBe(1)
      expect(result.errors[0].field).toBe('name')
    })

    it('应该跳过只有表头的文件', () => {
      const csvContent = `name,code,status`

      const result = dataService.parseCSV(csvContent)

      expect(result.success).toBe(false)
      expect(result.totalRows).toBe(0)
    })
  })
})
