import type { Schedule } from '../types'

const weekDates = ['2026-06-08', '2026-06-09', '2026-06-10', '2026-06-11', '2026-06-12', '2026-06-13', '2026-06-14']

const shiftConfigs = {
  morning: { startTime: '08:00', endTime: '16:00', hours: 8 },
  evening: { startTime: '14:00', endTime: '22:00', hours: 8 },
  rest: { startTime: '00:00', endTime: '00:00', hours: 0 }
}

const employeeSchedules: Record<string, Array<'morning' | 'evening' | 'rest'>> = {
  'emp-1': ['morning', 'morning', 'rest', 'morning', 'morning', 'evening', 'rest'],
  'emp-2': ['morning', 'evening', 'morning', 'morning', 'evening', 'morning', 'rest'],
  'emp-3': ['evening', 'morning', 'evening', 'rest', 'morning', 'morning', 'rest'],
  'emp-4': ['evening', 'evening', 'rest', 'evening', 'evening', 'morning', 'rest'],
  'emp-5': ['morning', 'rest', 'morning', 'morning', 'morning', 'evening', 'evening'],
  'emp-6': ['evening', 'morning', 'evening', 'morning', 'rest', 'morning', 'evening'],
  'emp-7': ['morning', 'evening', 'morning', 'evening', 'morning', 'rest', 'morning'],
  'emp-8': ['rest', 'rest', 'rest', 'rest', 'rest', 'rest', 'rest'],
  'emp-9': ['evening', 'morning', 'morning', 'rest', 'morning', 'morning', 'evening'],
  'emp-10': ['morning', 'evening', 'morning', 'evening', 'evening', 'rest', 'morning'],
  'emp-11': ['rest', 'rest', 'rest', 'rest', 'rest', 'rest', 'rest'],
  'emp-12': ['morning', 'morning', 'evening', 'morning', 'rest', 'evening', 'evening']
}

const employeeStoreMap: Record<string, string> = {
  'emp-1': 'store-1',
  'emp-2': 'store-1',
  'emp-3': 'store-1',
  'emp-4': 'store-1',
  'emp-5': 'store-2',
  'emp-6': 'store-2',
  'emp-7': 'store-2',
  'emp-8': 'store-2',
  'emp-9': 'store-3',
  'emp-10': 'store-3',
  'emp-11': 'store-3',
  'emp-12': 'store-3'
}

function generateSchedules(): Schedule[] {
  const schedules: Schedule[] = []
  let id = 1

  weekDates.forEach((date, dateIndex) => {
    Object.entries(employeeSchedules).forEach(([employeeId, shifts]) => {
      const shiftType = shifts[dateIndex]
      const config = shiftConfigs[shiftType]
      const storeId = employeeStoreMap[employeeId]

      schedules.push({
        id: `schedule-${id}`,
        employeeId,
        storeId,
        date,
        shiftType,
        startTime: config.startTime,
        endTime: config.endTime,
        hours: config.hours,
        status: dateIndex < 5 ? 'published' : 'draft'
      })
      id++
    })
  })

  return schedules
}

export const mockSchedules: Schedule[] = generateSchedules()
