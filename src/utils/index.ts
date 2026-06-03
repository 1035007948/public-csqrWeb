import dayjs from 'dayjs'

export function formatDate(date: string | Date, format = 'YYYY-MM-DD HH:mm:ss'): string {
  return dayjs(date).format(format)
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}分钟`
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
}

export function formatPercentage(value: number, decimals = 1): string {
  return `${(value * 100).toFixed(decimals)}%`
}

export function generateCode(prefix: string): string {
  const timestamp = Date.now().toString().slice(-6)
  const random = Math.floor(Math.random() * 100).toString().padStart(2, '0')
  return `${prefix}${timestamp}${random}`
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null

  return function(this: any, ...args: Parameters<T>) {
    if (timeoutId) clearTimeout(timeoutId)

    timeoutId = setTimeout(() => {
      func.apply(this, args)
    }, wait)
  }
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false

  return function(this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

export function downloadFile(content: string, filename: string, mimeType = 'text/plain'): void {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function parseCSV(csvString: string): string[][] {
  const lines = csvString.split('\n').filter(line => line.trim())
  return lines.map(line =>
    line.split(',').map(cell => cell.trim().replace(/^"|"$/g, ''))
  )
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    draft: '#909399',
    pending_review: '#e6a23c',
    pending_supplement: '#f56c6c',
    confirmed: '#67c23a',
    archived: '#409eff',
    rejected: '#f56c6c'
  }
  return colors[status] || '#909399'
}

export function getSeverityColor(severity: string): string {
  const colors: Record<string, string> = {
    low: '#909399',
    medium: '#e6a23c',
    high: '#f56c6c',
    critical: '#e02020'
  }
  return colors[severity] || '#909399'
}

export function calculateLoadRate(current: number, capacity: number): number {
  if (capacity === 0) return 0
  return Math.min(1, current / capacity)
}

export function isPeakHour(hour: number): boolean {
  return (hour >= 7 && hour <= 9) || (hour >= 11 && hour <= 13) || (hour >= 17 && hour <= 19)
}

export function validateRequired(value: any, fieldName: string): string | null {
  if (value === undefined || value === null || value === '') {
    return `${fieldName}不能为空`
  }
  return null
}

export function validateRange(
  value: number,
  min: number,
  max: number,
  fieldName: string
): string | null {
  if (value < min || value > max) {
    return `${fieldName}必须在 ${min} 到 ${max} 之间`
  }
  return null
}
