import React from 'react'
import { useDroppable } from '@dnd-kit/core'
import { X, User, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { useScheduleStore } from '@/store/useScheduleStore'
import { getDayName, isHoliday, formatDate } from '@/utils/dateUtils'
import { getShiftTypeLabel } from '@/utils/scheduleUtils'
import type { Schedule, Employee, Holiday } from '@/types'

interface ScheduleCellProps {
  date: string
}

interface ScheduledEmployeeProps {
  schedule: Schedule
  employee: Employee
  holiday?: Holiday
  onDelete: () => void
}

const ScheduledEmployee: React.FC<ScheduledEmployeeProps> = ({
  schedule,
  employee,
  holiday,
  onDelete
}) => {
  return (
    <div className="group relative flex items-center gap-2 p-2 rounded-md bg-white border border-gray-200 hover:border-gray-300 transition-colors">
      {employee.avatar ? (
        <img
          src={employee.avatar}
          alt={employee.name}
          className="w-7 h-7 rounded-full object-cover"
        />
      ) : (
        <div className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center">
          <User className="w-4 h-4 text-gray-400" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-gray-900 truncate">
          {employee.name}
        </div>
        <div className="flex items-center gap-1 mt-0.5">
          <Badge
            variant={schedule.shiftType === 'morning' ? 'success' : 'info'}
            className="text-[10px] px-1.5 py-0"
          >
            {getShiftTypeLabel(schedule.shiftType)}
          </Badge>
          {holiday && holiday.payMultiplier >= 3 && (
            <Badge variant="danger" className="text-[10px] px-1.5 py-0">
              <AlertTriangle className="w-2.5 h-2.5 mr-0.5" />
              三倍工资
            </Badge>
          )}
        </div>
      </div>
      <button
        onClick={onDelete}
        className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-red-100 transition-all"
      >
        <X className="w-3.5 h-3.5 text-red-500" />
      </button>
    </div>
  )
}

interface ShiftSectionProps {
  date: string
  shiftType: 'morning' | 'evening'
  isOver: boolean
}

const ShiftSection: React.FC<ShiftSectionProps> = ({ date, shiftType, isOver }) => {
  const { schedules, employees, holidays, deleteSchedule } = useScheduleStore()

  const dropId = `${date}-${shiftType}`
  const { setNodeRef } = useDroppable({
    id: dropId,
    data: {
      type: 'schedule-cell',
      date,
      shiftType
    }
  })

  const daySchedules = schedules.filter(
    (s: Schedule) => s.date === date && s.shiftType === shiftType
  )

  const holiday = isHoliday(date, holidays)

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex-1 p-2 rounded-lg transition-all duration-200 min-h-[80px]',
        'border-2 border-dashed',
        isOver
          ? 'border-primary-400 bg-primary-50'
          : 'border-gray-200 bg-gray-50/50 hover:bg-gray-50'
      )}
    >
      <div className="text-xs font-medium text-gray-500 mb-2">
        {shiftType === 'morning' ? '早班 08:00-16:00' : '晚班 14:00-22:00'}
      </div>
      <div className="space-y-1.5">
        {daySchedules.map((schedule: Schedule) => {
          const employee = employees.find((e: Employee) => e.id === schedule.employeeId)
          if (!employee) return null
          return (
            <ScheduledEmployee
              key={schedule.id}
              schedule={schedule}
              employee={employee}
              holiday={holiday}
              onDelete={() => deleteSchedule(schedule.id)}
            />
          )
        })}
      </div>
    </div>
  )
}

export const ScheduleCell: React.FC<ScheduleCellProps> = ({ date }) => {
  const { holidays } = useScheduleStore()

  const dayName = getDayName(date)
  const dateNum = formatDate(date, 'd')
  const holiday = isHoliday(date, holidays)
  const isWeekend = dayName === '周六' || dayName === '周日'

  const { isOver } = useDroppable({
    id: `cell-${date}`,
    disabled: true
  })

  return (
    <div
      className={cn(
        'flex flex-col rounded-xl border transition-all duration-200 overflow-hidden',
        holiday
          ? 'bg-amber-50 border-amber-200'
          : isWeekend
          ? 'bg-gray-50 border-gray-200'
          : 'bg-white border-gray-200'
      )}
    >
      <div className="px-3 py-2 border-b border-inherit">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-gray-900">{dateNum}</span>
            <span
              className={cn(
                'text-sm',
                isWeekend ? 'text-red-500' : 'text-gray-500'
              )}
            >
              {dayName}
            </span>
          </div>
          {holiday && (
            <Badge variant="warning" className="text-[10px]">
              {holiday.name}
              {holiday.payMultiplier > 1 && ` x${holiday.payMultiplier}`}
            </Badge>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-2 p-2">
        <ShiftSection date={date} shiftType="morning" isOver={isOver} />
        <ShiftSection date={date} shiftType="evening" isOver={isOver} />
      </div>
    </div>
  )
}
