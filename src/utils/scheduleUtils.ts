import { parseISO, isWithinInterval, addDays } from 'date-fns'
import type { Schedule, Employee, Holiday, ShiftType } from '../types'
import { isSameDay } from './dateUtils'

export function calculateWeeklyHours(
  employeeId: string,
  schedules: Schedule[],
  weekStart: string
): number {
  const startDate = parseISO(weekStart)
  const endDate = addDays(startDate, 6)

  const weekSchedules = schedules.filter(s => {
    if (s.employeeId !== employeeId) return false
    if (s.shiftType === 'rest') return false
    const scheduleDate = parseISO(s.date)
    return isWithinInterval(scheduleDate, { start: startDate, end: endDate })
  })

  return weekSchedules.reduce((total, s) => total + s.hours, 0)
}

export function isOverHours(hours: number): boolean {
  return hours > 40
}

export function calculateShiftCost(
  schedule: Schedule,
  employee: Employee,
  holidays: Holiday[]
): number {
  const holiday = holidays.find(h => isSameDay(h.date, schedule.date))
  const multiplier = holiday ? holiday.payMultiplier : 1
  return employee.hourlyRate * schedule.hours * multiplier
}

export function getShiftTypeLabel(shiftType: string): string {
  const labels: Record<ShiftType, string> = {
    morning: '早班',
    evening: '晚班',
    rest: '休息'
  }
  return labels[shiftType as ShiftType] || shiftType
}

export function getShiftTimeRange(shiftType: string): {
  startTime: string
  endTime: string
  hours: number
} {
  const ranges: Record<ShiftType, { startTime: string; endTime: string; hours: number }> = {
    morning: { startTime: '08:00', endTime: '16:00', hours: 8 },
    evening: { startTime: '14:00', endTime: '22:00', hours: 8 },
    rest: { startTime: '00:00', endTime: '00:00', hours: 0 }
  }
  return ranges[shiftType as ShiftType] || { startTime: '00:00', endTime: '00:00', hours: 0 }
}
