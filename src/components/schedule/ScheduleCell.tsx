import React, { useState, useEffect, useRef } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { X, User, AlertTriangle, MoreVertical, Calendar, Sun, Moon, Briefcase } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { useScheduleStore } from '@/store/useScheduleStore'
import { getDayName, isHoliday, formatDate } from '@/utils/dateUtils'
import { getShiftTypeLabel } from '@/utils/scheduleUtils'
import type { Schedule, Employee, Holiday, HolidayType } from '@/types'

interface ScheduleCellProps {
  date: string
  isHighlightedDate?: boolean
  highlightedEmployeeId?: string
  highlightedScheduleIds?: string[]
}

interface ScheduledEmployeeProps {
  schedule: Schedule
  employee: Employee
  holiday?: Holiday
  onDelete: () => void
  isHighlighted?: boolean
}

const ScheduledEmployee: React.FC<ScheduledEmployeeProps> = ({
  schedule,
  employee,
  holiday,
  onDelete,
  isHighlighted = false
}) => {
  return (
    <div className={cn(
      'group relative flex items-center gap-2 p-2 rounded-md bg-white border transition-all duration-200',
      isHighlighted 
        ? 'border-amber-400 bg-amber-50 ring-2 ring-amber-300 shadow-md scale-[1.02]' 
        : 'border-gray-200 hover:border-gray-300'
    )}>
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
  isHighlightedDate?: boolean
  highlightedEmployeeId?: string
  highlightedScheduleIds?: string[]
}

const ShiftSection: React.FC<ShiftSectionProps> = ({ 
  date, 
  shiftType, 
  isOver, 
  isHighlightedDate = false, 
  highlightedEmployeeId, 
  highlightedScheduleIds = [] 
}) => {
  const { schedules, employees, holidays, deleteSchedule, getGapInfo, currentStoreId } = useScheduleStore()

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
    (s: Schedule) => s.date === date && s.shiftType === shiftType && s.storeId === currentStoreId
  )

  const holiday = isHoliday(date, holidays)
  const gapInfo = getGapInfo(date, shiftType)
  const hasGap = gapInfo.gap > 0

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex-1 p-2 rounded-lg transition-all duration-200 min-h-[80px]',
        'border-2 border-dashed',
        hasGap
          ? 'border-red-400 bg-red-50/50'
          : isOver
          ? 'border-primary-400 bg-primary-50'
          : isHighlightedDate
          ? 'border-amber-400 bg-amber-50/50'
          : 'border-gray-200 bg-gray-50/50 hover:bg-gray-50'
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="text-xs font-medium text-gray-500">
          {shiftType === 'morning' ? '早班 08:00-16:00' : '晚班 14:00-22:00'}
        </div>
        <div className={cn(
          'text-xs font-medium',
          hasGap ? 'text-red-600' : 'text-gray-500'
        )}>
          {gapInfo.scheduled}/{gapInfo.required}
          {hasGap && <span className="ml-1">缺{gapInfo.gap}人</span>}
        </div>
      </div>
      <div className="space-y-1.5">
        {daySchedules.map((schedule: Schedule) => {
          const employee = employees.find((e: Employee) => e.id === schedule.employeeId)
          if (!employee) return null
          const isHighlighted = highlightedScheduleIds.includes(schedule.id) || 
                               highlightedEmployeeId === schedule.employeeId
          return (
            <ScheduledEmployee
              key={schedule.id}
              schedule={schedule}
              employee={employee}
              holiday={holiday}
              onDelete={() => deleteSchedule(schedule.id)}
              isHighlighted={isHighlighted}
            />
          )
        })}
      </div>
    </div>
  )
}

export const ScheduleCell: React.FC<ScheduleCellProps> = ({ 
  date, 
  isHighlightedDate = false, 
  highlightedEmployeeId, 
  highlightedScheduleIds = [] 
}) => {
  const { holidays, setHoliday } = useScheduleStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const dayName = getDayName(date)
  const dateNum = formatDate(date, 'd')
  const holiday = isHoliday(date, holidays)
  const isWeekend = dayName === '周六' || dayName === '周日'

  const { isOver } = useDroppable({
    id: `cell-${date}`,
    disabled: true
  })

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    setMenuOpen(!menuOpen)
  }

  const handleSetHoliday = (type: HolidayType) => {
    setHoliday(date, type)
    setMenuOpen(false)
  }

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
      <div
        className="px-3 py-2 border-b border-inherit cursor-pointer hover:bg-black/5 transition-colors"
        onClick={() => setMenuOpen(!menuOpen)}
        onContextMenu={handleContextMenu}
      >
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
          <div className="flex items-center gap-2">
            {holiday && (
              <Badge variant="warning" className="text-[10px]">
                {holiday.name}
                {holiday.payMultiplier > 1 && ` x${holiday.payMultiplier}`}
              </Badge>
            )}
            <button className="p-1 rounded hover:bg-black/5 transition-colors">
              <MoreVertical className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>
      </div>
      {menuOpen && (
        <div
          ref={menuRef}
          className="absolute z-50 bg-white rounded-lg shadow-lg border border-gray-200 py-1 min-w-[160px]"
          style={{ top: 'auto', left: 'auto' }}
        >
          <button
            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
            onClick={() => handleSetHoliday('rest')}
          >
            <Moon className="w-4 h-4 text-blue-500" />
            设为休息日
          </button>
          <button
            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
            onClick={() => handleSetHoliday('legal')}
          >
            <Sun className="w-4 h-4 text-red-500" />
            设为法定节假日
          </button>
          <button
            className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
            onClick={() => handleSetHoliday('workday')}
          >
            <Briefcase className="w-4 h-4 text-gray-500" />
            设为普通工作日
          </button>
        </div>
      )}
      <div className="flex flex-col gap-2 p-2">
        <ShiftSection 
          date={date} 
          shiftType="morning" 
          isOver={isOver}
          isHighlightedDate={isHighlightedDate}
          highlightedEmployeeId={highlightedEmployeeId}
          highlightedScheduleIds={highlightedScheduleIds}
        />
        <ShiftSection 
          date={date} 
          shiftType="evening" 
          isOver={isOver}
          isHighlightedDate={isHighlightedDate}
          highlightedEmployeeId={highlightedEmployeeId}
          highlightedScheduleIds={highlightedScheduleIds}
        />
      </div>
    </div>
  )
}
