export interface Store {
  id: string
  name: string
  address: string
  phone: string
}

export interface Position {
  id: string
  name: string
  hourlyRate: number
  color: string
}

export interface Employee {
  id: string
  name: string
  avatar?: string
  positionId: string
  storeId: string
  phone: string
  email: string
  idCard: string
  hireDate: string
  status: 'active' | 'inactive' | 'leave'
  hourlyRate: number
  contractType: string
  contractStartDate: string
  contractEndDate: string
}

export type ShiftType = 'morning' | 'evening' | 'rest'

export interface Schedule {
  id: string
  employeeId: string
  date: string
  shiftType: ShiftType
  startTime: string
  endTime: string
  hours: number
  storeId: string
  status: 'published' | 'draft'
}

export type AttendanceStatus = 'normal' | 'late' | 'early' | 'absent' | 'overtime' | 'pending'

export interface Attendance {
  id: string
  scheduleId: string
  employeeId: string
  date: string
  checkIn?: string
  checkOut?: string
  status: AttendanceStatus
  actualHours?: number
  note?: string
  lateMinutes?: number
  earlyMinutes?: number
}

export type SwapRequestStatus = 'pending' | 'approved' | 'rejected'

export interface SwapRequest {
  id: string
  requesterId: string
  targetId: string
  requesterScheduleId?: string
  targetScheduleId?: string
  requesterDate: string
  targetDate: string
  date?: string
  reason: string
  status: SwapRequestStatus
  createdAt: string
  reviewedAt?: string
  reviewedBy?: string
  rejectReason?: string
}

export interface Holiday {
  id: string
  name: string
  date: string
  type: 'legal' | 'weekend' | 'special' | 'rest'
  payMultiplier: number
}

export type DayName = '周一' | '周二' | '周三' | '周四' | '周五' | '周六' | '周日'

export interface StoreConfig {
  storeId: string
  morningRequired: number
  eveningRequired: number
}

export type HolidayType = 'legal' | 'rest' | 'workday'

export type ConflictType = 'consecutive_shifts' | 'cross_store' | 'over_hours' | 'duplicate_shift'

export interface ScheduleConflict {
  id: string
  type: ConflictType
  employeeId: string
  employeeName: string
  date: string
  description: string
  severity: 'high' | 'medium' | 'low'
  shiftType?: ShiftType
  relatedScheduleIds: string[]
}

export interface PublishRecord {
  id: string
  storeId: string
  weekStart: string
  publishedAt: string
  publishedBy: string
  employeeIds: string[]
  readEmployeeIds: string[]
  confirmedEmployeeIds: string[]
  scheduleCount: number
}

export interface HighlightState {
  employeeId?: string
  scheduleIds?: string[]
  date?: string
}
