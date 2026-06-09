import { format, startOfWeek, addDays, isSameDay as isSameDayDateFns, parseISO, getDay } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { Holiday, DayName } from '../types'

const DAY_NAMES: DayName[] = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

export function getWeekStart(date: Date): string {
  const weekStart = startOfWeek(date, { weekStartsOn: 1 })
  return format(weekStart, 'yyyy-MM-dd')
}

export function getWeekDates(weekStart: string): string[] {
  const startDate = parseISO(weekStart)
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(startDate, i)
    return format(date, 'yyyy-MM-dd')
  })
}

export function formatDate(dateStr: string, formatStr: string = 'yyyy年MM月dd日'): string {
  const date = parseISO(dateStr)
  return format(date, formatStr, { locale: zhCN })
}

export function formatTime(timeStr: string): string {
  if (!timeStr) return ''
  return timeStr.slice(0, 5)
}

export function isSameDay(date1: string, date2: string): boolean {
  const d1 = parseISO(date1)
  const d2 = parseISO(date2)
  return isSameDayDateFns(d1, d2)
}

export function isHoliday(dateStr: string, holidays: Holiday[]): Holiday | undefined {
  return holidays.find(h => isSameDay(h.date, dateStr))
}

export function getDayName(dateStr: string): string {
  const date = parseISO(dateStr)
  const dayIndex = getDay(date)
  return DAY_NAMES[dayIndex]
}
