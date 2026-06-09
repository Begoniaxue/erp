export const DATE_FORMAT = 'YYYY-MM-DD'
export const DATETIME_FORMAT = 'YYYY-MM-DD HH:mm:ss'
export const TIME_FORMAT = 'HH:mm:ss'

function padZero(num: number, len: number = 2): string {
  return num.toString().padStart(len, '0')
}

export function formatDate(date: string | Date | null | undefined, format: string = DATE_FORMAT): string {
  if (!date) return ''
  
  let d: Date
  if (date instanceof Date) {
    d = date
  } else if (typeof date === 'string') {
    d = new Date(date)
  } else {
    return ''
  }
  
  if (isNaN(d.getTime())) return ''
  
  const year = d.getFullYear()
  const month = padZero(d.getMonth() + 1)
  const day = padZero(d.getDate())
  const hours = padZero(d.getHours())
  const minutes = padZero(d.getMinutes())
  const seconds = padZero(d.getSeconds())
  
  return format
    .replace(/YYYY/g, String(year))
    .replace(/MM/g, month)
    .replace(/DD/g, day)
    .replace(/HH/g, hours)
    .replace(/mm/g, minutes)
    .replace(/ss/g, seconds)
}

export function formatDateTime(date: string | Date | null | undefined): string {
  return formatDate(date, DATETIME_FORMAT)
}

export function formatTime(date: string | Date | null | undefined): string {
  return formatDate(date, TIME_FORMAT)
}

export function getToday(format: string = DATE_FORMAT): string {
  return formatDate(new Date(), format)
}

export function getCurrentDateTime(): string {
  return formatDate(new Date(), DATETIME_FORMAT)
}

export function getCurrentISOString(): string {
  return new Date().toISOString()
}

export function parseDate(dateStr: string): Date | null {
  if (!dateStr) return null
  const d = new Date(dateStr)
  return isNaN(d.getTime()) ? null : d
}

export function getDateString(date: Date = new Date()): string {
  const year = date.getFullYear()
  const month = padZero(date.getMonth() + 1)
  const day = padZero(date.getDate())
  return `${year}-${month}-${day}`
}

export function extractDate(dateStr: string | null | undefined): string | null {
  if (!dateStr) return null
  if (dateStr.includes('T')) {
    return dateStr.split('T')[0]
  }
  if (dateStr.length > 10) {
    return dateStr.substring(0, 10)
  }
  return dateStr
}
