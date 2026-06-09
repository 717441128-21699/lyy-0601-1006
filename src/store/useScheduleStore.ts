import { create } from 'zustand'
import type {
  Store,
  Position,
  Employee,
  Schedule,
  Attendance,
  SwapRequest,
  Holiday,
  ShiftType,
  AttendanceStatus,
  StoreConfig,
  HolidayType,
  ScheduleConflict,
  ConflictType,
  PublishRecord,
  HighlightState
} from '../types'
import { loadFromStorage, saveToStorage } from '../utils/storage'
import { getWeekStart, getWeekDates, isSameDay } from '../utils/dateUtils'
import { getShiftTimeRange } from '../utils/scheduleUtils'
import { addDays, format, parseISO } from 'date-fns'
import { mockStores } from '../data/mockStores'
import { mockPositions } from '../data/mockPositions'
import { mockEmployees } from '../data/mockEmployees'
import { mockSchedules } from '../data/mockSchedules'
import { mockAttendances } from '../data/mockAttendances'
import { mockHolidays } from '../data/mockHolidays'
import { mockSwapRequests } from '../data/mockSwapRequests'

const STORAGE_KEY = 'schedule-store-v2'

interface MockData {
  stores: Store[]
  positions: Position[]
  employees: Employee[]
  schedules: Schedule[]
  attendances: Attendance[]
  swapRequests: SwapRequest[]
  holidays: Holiday[]
  storeConfigs: StoreConfig[]
  publishRecords: PublishRecord[]
}

function generateMockData(): MockData {
  return {
    stores: mockStores,
    positions: mockPositions,
    employees: mockEmployees,
    schedules: mockSchedules,
    attendances: mockAttendances,
    swapRequests: mockSwapRequests,
    holidays: mockHolidays,
    storeConfigs: mockStores.map(store => ({
      storeId: store.id,
      morningRequired: 3,
      eveningRequired: 3
    })),
    publishRecords: []
  }
}

interface ScheduleState extends MockData {
  currentStoreId: string
  currentWeekStart: string
  highlight: HighlightState
  setCurrentStore: (storeId: string) => void
  setCurrentWeek: (weekStart: string) => void
  setHighlight: (highlight: HighlightState) => void
  clearHighlight: () => void
  addSchedule: (schedule: Pick<Schedule, 'employeeId' | 'date' | 'shiftType' | 'storeId'>) => void
  updateSchedule: (id: string, updates: Partial<Schedule>) => void
  deleteSchedule: (id: string) => void
  moveSchedule: (id: string, newDate: string) => void
  setScheduleToRest: (id: string) => void
  publishSchedules: (weekStart: string) => void
  markPublishRead: (recordId: string, employeeId: string) => void
  markPublishConfirmed: (recordId: string, employeeId: string) => void
  createSwapRequest: (request: Omit<SwapRequest, 'id' | 'status' | 'createdAt'>) => void
  approveSwapRequest: (id: string, reviewedBy: string) => void
  rejectSwapRequest: (id: string, reviewedBy: string, rejectReason: string) => void
  copyLastWeekSchedule: () => void
  importAttendance: (attendances: Omit<Attendance, 'id'>[]) => void
  markAttendanceStatus: (id: string, status: AttendanceStatus, remark?: string, minutes?: number) => void
  addEmployee: (employee: Omit<Employee, 'id'>) => void
  updateEmployee: (id: string, updates: Partial<Employee>) => void
  deleteEmployee: (id: string) => void
  setHoliday: (date: string, type: HolidayType, name?: string, payMultiplier?: number) => void
  setHolidayBatch: (startDate: string, endDate: string, type: HolidayType, name?: string, payMultiplier?: number) => void
  getGapInfo: (date: string, shiftType: 'morning' | 'evening') => { scheduled: number; required: number; gap: number }
  getScheduleConflicts: (weekStart: string) => ScheduleConflict[]
  getPublishRecords: (storeId?: string, weekStart?: string) => PublishRecord[]
  calculateHolidayBatchImpact: (startDate: string, endDate: string, type: HolidayType, payMultiplier?: number) => { affectedDates: string[]; costChange: number; originalCost: number; newCost: number }
}

const mockData = generateMockData()
const initialState: MockData = loadFromStorage<MockData>(STORAGE_KEY, mockData)

export const useScheduleStore = create<ScheduleState>((set, get) => {
  const saveState = () => {
    const {
      stores,
      positions,
      employees,
      schedules,
      attendances,
      swapRequests,
      holidays,
      storeConfigs,
      publishRecords
    } = get()
    saveToStorage(STORAGE_KEY, {
      stores,
      positions,
      employees,
      schedules,
      attendances,
      swapRequests,
      holidays,
      storeConfigs,
      publishRecords
    })
  }

  return {
    ...initialState,
    currentStoreId: initialState.stores[0]?.id || '',
    currentWeekStart: getWeekStart(new Date()),
    highlight: {},

    setCurrentStore: (storeId: string) => {
      set({ currentStoreId: storeId })
    },

    setCurrentWeek: (weekStart: string) => {
      set({ currentWeekStart: weekStart })
    },

    setHighlight: (highlight) => {
      set({ highlight })
    },

    clearHighlight: () => {
      set({ highlight: {} })
    },

    moveSchedule: (id, newDate) => {
      const state = get()
      const schedule = state.schedules.find(s => s.id === id)
      if (!schedule) return
      const timeRange = getShiftTimeRange(schedule.shiftType)
      set(state => ({
        schedules: state.schedules.map(s =>
          s.id === id ? { ...s, date: newDate, startTime: timeRange.startTime, endTime: timeRange.endTime } : s
        )
      }))
      saveState()
    },

    setScheduleToRest: (id) => {
      const state = get()
      const schedule = state.schedules.find(s => s.id === id)
      if (!schedule) return
      set(state => ({
        schedules: state.schedules.map(s =>
          s.id === id ? { ...s, shiftType: 'rest' as const, startTime: '', endTime: '', hours: 0 } : s
        )
      }))
      saveState()
    },

    addSchedule: (schedule) => {
      const timeRange = getShiftTimeRange(schedule.shiftType)
      const newSchedule: Schedule = {
        ...schedule,
        id: `schedule-${Date.now()}`,
        startTime: timeRange.startTime,
        endTime: timeRange.endTime,
        hours: timeRange.hours,
        status: 'draft'
      }
      set(state => ({ schedules: [...state.schedules, newSchedule] }))
      saveState()
    },

    updateSchedule: (id, updates) => {
      set(state => ({
        schedules: state.schedules.map(s =>
          s.id === id ? { ...s, ...updates } : s
        )
      }))
      saveState()
    },

    deleteSchedule: (id) => {
      set(state => ({
        schedules: state.schedules.filter(s => s.id !== id)
      }))
      saveState()
    },

    createSwapRequest: (request) => {
      const newRequest: SwapRequest = {
        ...request,
        id: `swap-${Date.now()}`,
        status: 'pending',
        createdAt: new Date().toISOString()
      }
      set(state => ({
        swapRequests: [...state.swapRequests, newRequest]
      }))
      saveState()
    },

    approveSwapRequest: (id, reviewedBy) => {
      const state = get()
      const request = state.swapRequests.find(r => r.id === id)
      if (!request) return

      const requesterSchedule = state.schedules.find(
        s => s.employeeId === request.requesterId && isSameDay(s.date, request.requesterDate)
      )
      const targetSchedule = state.schedules.find(
        s => s.employeeId === request.targetId && isSameDay(s.date, request.targetDate)
      )

      if (requesterSchedule && targetSchedule) {
        const updatedSchedules = state.schedules.filter(
          s => s.id !== requesterSchedule.id && s.id !== targetSchedule.id
        )

        const newScheduleForTarget: Schedule = {
          id: `schedule-${Date.now()}-1`,
          employeeId: request.targetId,
          date: requesterSchedule.date,
          shiftType: requesterSchedule.shiftType,
          startTime: requesterSchedule.startTime,
          endTime: requesterSchedule.endTime,
          hours: requesterSchedule.hours,
          storeId: requesterSchedule.storeId,
          status: requesterSchedule.status
        }

        const newScheduleForRequester: Schedule = {
          id: `schedule-${Date.now()}-2`,
          employeeId: request.requesterId,
          date: targetSchedule.date,
          shiftType: targetSchedule.shiftType,
          startTime: targetSchedule.startTime,
          endTime: targetSchedule.endTime,
          hours: targetSchedule.hours,
          storeId: targetSchedule.storeId,
          status: targetSchedule.status
        }

        set(state => ({
          schedules: [...updatedSchedules, newScheduleForTarget, newScheduleForRequester],
          swapRequests: state.swapRequests.map(r =>
            r.id === id
              ? {
                  ...r,
                  status: 'approved',
                  reviewedAt: new Date().toISOString(),
                  reviewedBy
                }
              : r
          )
        }))
        saveState()
      }
    },

    rejectSwapRequest: (id, reviewedBy, rejectReason) => {
      set(state => ({
        swapRequests: state.swapRequests.map(r =>
          r.id === id
            ? {
                ...r,
                status: 'rejected',
                reviewedAt: new Date().toISOString(),
                reviewedBy,
                rejectReason
              }
            : r
        )
      }))
      saveState()
    },

    publishSchedules: (weekStart) => {
      const state = get()
      const weekDates = getWeekDates(weekStart)
      const publishedSchedules = state.schedules.filter(s =>
        weekDates.some(d => isSameDay(s.date, d)) && 
        s.status === 'draft' && 
        s.storeId === state.currentStoreId
      )
      const employeeIds = [...new Set(publishedSchedules.map(s => s.employeeId))]
      
      const newRecord: PublishRecord = {
        id: `publish-${Date.now()}`,
        storeId: state.currentStoreId,
        weekStart,
        publishedAt: new Date().toISOString(),
        publishedBy: '张店长',
        employeeIds,
        readEmployeeIds: [],
        confirmedEmployeeIds: [],
        scheduleCount: publishedSchedules.length
      }

      set(state => ({
        schedules: state.schedules.map(s => {
          if (weekDates.some(d => isSameDay(s.date, d)) && s.status === 'draft' && s.storeId === state.currentStoreId) {
            return { ...s, status: 'published' }
          }
          return s
        }),
        publishRecords: [...state.publishRecords, newRecord]
      }))
      saveState()
    },

    markPublishRead: (recordId, employeeId) => {
      set(state => ({
        publishRecords: state.publishRecords.map(r => {
          if (r.id !== recordId) return r
          if (r.readEmployeeIds.includes(employeeId)) return r
          return { ...r, readEmployeeIds: [...r.readEmployeeIds, employeeId] }
        })
      }))
      saveState()
    },

    markPublishConfirmed: (recordId, employeeId) => {
      set(state => ({
        publishRecords: state.publishRecords.map(r => {
          if (r.id !== recordId) return r
          if (r.confirmedEmployeeIds.includes(employeeId)) return r
          return { 
            ...r, 
            confirmedEmployeeIds: [...r.confirmedEmployeeIds, employeeId],
            readEmployeeIds: r.readEmployeeIds.includes(employeeId) 
              ? r.readEmployeeIds 
              : [...r.readEmployeeIds, employeeId]
          }
        })
      }))
      saveState()
    },

    copyLastWeekSchedule: () => {
      const state = get()
      const currentWeekStart = parseISO(state.currentWeekStart)
      const lastWeekStart = addDays(currentWeekStart, -7)
      const lastWeekDates = getWeekDates(format(lastWeekStart, 'yyyy-MM-dd'))
      const currentWeekDates = getWeekDates(state.currentWeekStart)

      const lastWeekSchedules = state.schedules.filter(s =>
        lastWeekDates.some(d => isSameDay(s.date, d))
      )

      const newSchedules = lastWeekSchedules.map(s => {
        const dayIndex = lastWeekDates.findIndex(d => isSameDay(s.date, d))
        const newDate = currentWeekDates[dayIndex]
        const timeRange = getShiftTimeRange(s.shiftType)
        return {
          id: `schedule-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          employeeId: s.employeeId,
          date: newDate,
          shiftType: s.shiftType as ShiftType,
          startTime: timeRange.startTime,
          endTime: timeRange.endTime,
          hours: timeRange.hours,
          storeId: s.storeId,
          status: 'draft' as const
        } as Schedule
      })

      const existingDates = new Set(
        state.schedules
          .filter(s => currentWeekDates.some(d => isSameDay(s.date, d)))
          .map(s => `${s.employeeId}-${s.date}`)
      )

      const schedulesToAdd = newSchedules.filter(
        s => !existingDates.has(`${s.employeeId}-${s.date}`)
      )

      set(state => ({
        schedules: [...state.schedules, ...schedulesToAdd]
      }))
      saveState()
    },

    importAttendance: (attendances) => {
      const newAttendances = attendances.map((a, index) => ({
        ...a,
        id: `att-${Date.now()}-${index}`
      })) as Attendance[]

      set(state => {
        const existingIds = new Set(state.attendances.map(a => a.id))
        const uniqueNew = newAttendances.filter(a => !existingIds.has(a.id))
        return { attendances: [...state.attendances, ...uniqueNew] }
      })
      saveState()
    },

    markAttendanceStatus: (id, status, remark, minutes) => {
      set(state => ({
        attendances: state.attendances.map(a => {
          if (a.id !== id) return a
          const updates: Partial<Attendance> = { status, note: remark }
          if (status === 'late') {
            updates.lateMinutes = minutes
            updates.earlyMinutes = undefined
          } else if (status === 'early') {
            updates.earlyMinutes = minutes
            updates.lateMinutes = undefined
          } else {
            updates.lateMinutes = undefined
            updates.earlyMinutes = undefined
          }
          return { ...a, ...updates }
        })
      }))
      saveState()
    },

    addEmployee: (employee) => {
      const newEmployee: Employee = {
        ...employee,
        id: `emp-${Date.now()}`
      }
      set(state => ({ employees: [...state.employees, newEmployee] }))
      saveState()
    },

    updateEmployee: (id, updates) => {
      set(state => ({
        employees: state.employees.map(e =>
          e.id === id ? { ...e, ...updates } : e
        )
      }))
      saveState()
    },

    deleteEmployee: (id) => {
      set(state => ({
        employees: state.employees.filter(e => e.id !== id)
      }))
      saveState()
    },

    setHoliday: (date, type, name, payMultiplier) => {
      const state = get()
      if (type === 'workday') {
        set(state => ({
          holidays: state.holidays.filter(h => !isSameDay(h.date, date))
        }))
      } else {
        const existingIndex = state.holidays.findIndex(h => isSameDay(h.date, date))
        const defaultPayMultiplier = type === 'legal' ? 3 : 2
        const defaultName = type === 'legal' ? '法定节假日' : '休息日'
        const newHoliday: Holiday = {
          id: existingIndex >= 0 ? state.holidays[existingIndex].id : `holiday-${Date.now()}`,
          date,
          name: name || defaultName,
          type: type as 'legal' | 'rest',
          payMultiplier: payMultiplier ?? defaultPayMultiplier
        }
        if (existingIndex >= 0) {
          set(state => ({
            holidays: state.holidays.map((h, i) => i === existingIndex ? newHoliday : h)
          }))
        } else {
          set(state => ({
            holidays: [...state.holidays, newHoliday]
          }))
        }
      }
      saveState()
    },

    getGapInfo: (date, shiftType) => {
      const state = get()
      const storeConfig = state.storeConfigs.find(sc => sc.storeId === state.currentStoreId)
      const required = shiftType === 'morning'
        ? (storeConfig?.morningRequired ?? 3)
        : (storeConfig?.eveningRequired ?? 3)
      const scheduled = state.schedules.filter(
        s => s.date === date &&
             s.shiftType === shiftType &&
             s.storeId === state.currentStoreId
      ).length
      return {
        scheduled,
        required,
        gap: required - scheduled
      }
    },

    setHolidayBatch: (startDate, endDate, type, name, payMultiplier) => {
      const state = get()
      const start = parseISO(startDate)
      const end = parseISO(endDate)
      const dates: string[] = []
      
      let current = new Date(start)
      while (current <= end) {
        dates.push(format(current, 'yyyy-MM-dd'))
        current = addDays(current, 1)
      }

      if (type === 'workday') {
        set(state => ({
          holidays: state.holidays.filter(h => !dates.some(d => isSameDay(h.date, d)))
        }))
      } else {
        const defaultPayMultiplier = type === 'legal' ? 3 : 2
        const defaultName = type === 'legal' ? '法定节假日' : '休息日'
        const newHolidays = dates.map((date, index) => {
          const existingIndex = state.holidays.findIndex(h => isSameDay(h.date, date))
          return {
            id: existingIndex >= 0 
              ? state.holidays[existingIndex].id 
              : `holiday-${Date.now()}-${index}`,
            date,
            name: name || defaultName,
            type: type as 'legal' | 'rest',
            payMultiplier: payMultiplier ?? defaultPayMultiplier
          } as Holiday
        })
        
        set(state => {
          const existingDates = new Set(state.holidays.map(h => h.date))
          const updatedHolidays = state.holidays.filter(h => !dates.some(d => isSameDay(h.date, d)))
          return {
            holidays: [...updatedHolidays, ...newHolidays]
          }
        })
      }
      saveState()
    },

    getScheduleConflicts: (weekStart) => {
      const state = get()
      const weekDates = getWeekDates(weekStart)
      const conflicts: ScheduleConflict[] = []
      const MAX_WEEKLY_HOURS = 40

      const getEmployeeName = (employeeId: string) => {
        const emp = state.employees.find(e => e.id === employeeId)
        return emp?.name || '未知员工'
      }

      const formatDateLabel = (dateStr: string) => {
        const d = parseISO(dateStr)
        const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
        return `${format(d, 'MM月dd日')} ${dayNames[d.getDay()]}`
      }

      state.employees.forEach(employee => {
        const employeeSchedules = state.schedules.filter(s => 
          s.employeeId === employee.id && 
          weekDates.some(d => isSameDay(s.date, d)) &&
          s.shiftType !== 'rest'
        )

        if (employeeSchedules.length === 0) return

        const weeklyHours = employeeSchedules.reduce((sum, s) => sum + s.hours, 0)
        if (weeklyHours > MAX_WEEKLY_HOURS) {
          conflicts.push({
            id: `conflict-overhours-${employee.id}`,
            type: 'over_hours',
            employeeId: employee.id,
            employeeName: employee.name,
            date: weekStart,
            description: `本周工时 ${weeklyHours.toFixed(1)} 小时，超过上限 ${MAX_WEEKLY_HOURS} 小时`,
            severity: 'high',
            relatedScheduleIds: employeeSchedules.map(s => s.id)
          })
        }

        weekDates.forEach(date => {
          const daySchedules = employeeSchedules.filter(s => isSameDay(s.date, date))
          
          if (daySchedules.length > 1) {
            const hasMorning = daySchedules.some(s => s.shiftType === 'morning')
            const hasEvening = daySchedules.some(s => s.shiftType === 'evening')
            
            if (hasMorning && hasEvening) {
              conflicts.push({
                id: `conflict-consecutive-${employee.id}-${date}`,
                type: 'consecutive_shifts',
                employeeId: employee.id,
                employeeName: employee.name,
                date,
                description: `${formatDateLabel(date)} 早晚班连排（早班+晚班共16小时）`,
                severity: 'high',
                shiftType: 'morning',
                relatedScheduleIds: daySchedules.map(s => s.id)
              })
            }

            const storeIds = new Set(daySchedules.map(s => s.storeId))
            if (storeIds.size > 1) {
              const storeNames = Array.from(storeIds).map(sid => 
                state.stores.find(s => s.id === sid)?.name || sid
              ).join('、')
              conflicts.push({
                id: `conflict-crossstore-${employee.id}-${date}`,
                type: 'cross_store',
                employeeId: employee.id,
                employeeName: employee.name,
                date,
                description: `${formatDateLabel(date)} 跨门店排班（${storeNames}）`,
                severity: 'medium',
                relatedScheduleIds: daySchedules.map(s => s.id)
              })
            }

            const shiftTypes = daySchedules.map(s => s.shiftType)
            const hasDuplicate = shiftTypes.length !== new Set(shiftTypes).size
            if (hasDuplicate) {
              conflicts.push({
                id: `conflict-duplicate-${employee.id}-${date}`,
                type: 'duplicate_shift',
                employeeId: employee.id,
                employeeName: employee.name,
                date,
                description: `${formatDateLabel(date)} 同一班次重复排班`,
                severity: 'high',
                relatedScheduleIds: daySchedules.map(s => s.id)
              })
            }
          }
        })
      })

      return conflicts.sort((a, b) => {
        const severityOrder = { high: 0, medium: 1, low: 2 }
        return severityOrder[a.severity] - severityOrder[b.severity]
      })
    },

    getPublishRecords: (storeId, weekStart) => {
      const state = get()
      return state.publishRecords
        .filter(r => !storeId || r.storeId === storeId)
        .filter(r => !weekStart || r.weekStart === weekStart)
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    },

    calculateHolidayBatchImpact: (startDate, endDate, type, payMultiplier) => {
      const state = get()
      const start = parseISO(startDate)
      const end = parseISO(endDate)
      const affectedDates: string[] = []
      
      let current = new Date(start)
      while (current <= end) {
        affectedDates.push(format(current, 'yyyy-MM-dd'))
        current = addDays(current, 1)
      }

      const defaultMultiplier = type === 'legal' ? 3 : type === 'rest' ? 2 : 1
      const newMultiplier = payMultiplier ?? defaultMultiplier

      let originalCost = 0
      let newCost = 0

      state.schedules.forEach(schedule => {
        if (!affectedDates.some(d => isSameDay(schedule.date, d))) return
        if (schedule.shiftType === 'rest') return
        
        const employee = state.employees.find(e => e.id === schedule.employeeId)
        if (!employee) return

        const existingHoliday = state.holidays.find(h => isSameDay(h.date, schedule.date))
        const originalMultiplier = existingHoliday ? existingHoliday.payMultiplier : 1
        
        originalCost += employee.hourlyRate * schedule.hours * originalMultiplier
        newCost += employee.hourlyRate * schedule.hours * newMultiplier
      })

      return {
        affectedDates,
        originalCost,
        newCost,
        costChange: newCost - originalCost
      }
    }
  }
})
