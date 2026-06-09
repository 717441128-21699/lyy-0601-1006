import React, { useState, useMemo, useEffect } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core'
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Copy,
  Send,
  Filter,
  Store,
  Users,
  AlertTriangle,
  X
} from 'lucide-react'
import { addDays, format, parseISO } from 'date-fns'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { useScheduleStore } from '@/store/useScheduleStore'
import { getWeekDates, formatDate } from '@/utils/dateUtils'
import { calculateWeeklyHours, isOverHours } from '@/utils/scheduleUtils'
import { EmployeeCard } from './EmployeeCard'
import { ScheduleCell } from './ScheduleCell'
import type { Employee, Position, ShiftType } from '@/types'

interface WeeklyCalendarProps {
  onPublish?: () => void
  onOverHoursWarning?: (hasWarning: boolean) => void
}

export const WeeklyCalendar: React.FC<WeeklyCalendarProps> = ({
  onPublish,
  onOverHoursWarning
}) => {
  const store = useScheduleStore()
  const {
    stores,
    positions,
    employees,
    schedules,
    currentStoreId,
    currentWeekStart,
    highlight,
    setCurrentStore,
    setCurrentWeek,
    setHighlight,
    clearHighlight,
    addSchedule,
    deleteSchedule,
    publishSchedules,
    copyLastWeekSchedule,
    getGapInfo
  } = store

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (highlight.employeeId || highlight.scheduleIds?.length) {
        clearHighlight()
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [highlight, clearHighlight])

  const [activeId, setActiveId] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week')
  const [positionFilter, setPositionFilter] = useState<string>('')

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const weekDates = useMemo(() => getWeekDates(currentWeekStart), [currentWeekStart])
  const activeEmployee = employees.find((e: Employee) => e.id === activeId)

  const weeklyGapSummary = useMemo(() => {
    let totalGap = 0
    weekDates.forEach(date => {
      const morningGap = getGapInfo(date, 'morning')
      const eveningGap = getGapInfo(date, 'evening')
      totalGap += Math.max(0, morningGap.gap) + Math.max(0, eveningGap.gap)
    })
    return totalGap
  }, [weekDates, getGapInfo, schedules, currentStoreId])

  const filteredEmployees = useMemo(() => {
    return employees.filter((e: Employee) => {
      if (e.storeId !== currentStoreId) return false
      if (e.status !== 'active') return false
      if (positionFilter && e.positionId !== positionFilter) return false
      return true
    })
  }, [employees, currentStoreId, positionFilter])

  const hasOverHours = useMemo(() => {
    return filteredEmployees.some((e: Employee) => {
      const hours = calculateWeeklyHours(e.id, schedules, currentWeekStart)
      return isOverHours(hours)
    })
  }, [filteredEmployees, schedules, currentWeekStart])

  React.useEffect(() => {
    onOverHoursWarning?.(hasOverHours)
  }, [hasOverHours, onOverHoursWarning])

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = event
    if (!over) return

    const activeData = active.data.current
    const overData = over.data.current
    if (!activeData || !overData) return

    if (activeData.type === 'employee' && overData.type === 'schedule-cell') {
      const employee = activeData.employee as Employee
      const date = overData.date as string
      const shiftType = overData.shiftType as ShiftType

      const existingSchedule = schedules.find(
        (s) =>
          s.employeeId === employee.id &&
          s.date === date &&
          s.shiftType === shiftType
      )

      if (existingSchedule) {
        deleteSchedule(existingSchedule.id)
      } else {
        addSchedule({
          employeeId: employee.id,
          date,
          shiftType,
          storeId: employee.storeId
        })
      }
    }
  }

  const handlePrevWeek = () => {
    setCurrentWeek(format(addDays(parseISO(currentWeekStart), -7), 'yyyy-MM-dd'))
  }

  const handleNextWeek = () => {
    setCurrentWeek(format(addDays(parseISO(currentWeekStart), 7), 'yyyy-MM-dd'))
  }

  const handleToday = () => {
    const today = new Date()
    const weekStart = format(
      new Date(today.getFullYear(), today.getMonth(), today.getDate() - ((today.getDay() + 6) % 7)),
      'yyyy-MM-dd'
    )
    setCurrentWeek(weekStart)
  }

  const handlePublish = () => {
    publishSchedules(currentWeekStart)
    onPublish?.()
  }

  const storeOptions = stores.map((s) => ({ value: s.id, label: s.name }))
  const positionOptions = [
    { value: '', label: '全部岗位' },
    ...positions.map((p: Position) => ({ value: p.id, label: p.name }))
  ]

  const weekStartFormatted = formatDate(currentWeekStart, 'MM月dd日')
  const weekEndFormatted = formatDate(weekDates[6], 'MM月dd日')

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-col h-full bg-gray-50 rounded-2xl overflow-hidden">
        <div className="flex flex-col gap-4 p-4 bg-white border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary-50">
                <CalendarIcon className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-900">排班日历</h2>
                <p className="text-sm text-gray-500">
                  {weekStartFormatted} - {weekEndFormatted}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handlePrevWeek}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button variant="secondary" size="sm" onClick={handleToday}>
                今天
              </Button>
              <Button variant="ghost" size="sm" onClick={handleNextWeek}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <Store className="w-4 h-4 text-gray-400" />
              <Select
                options={storeOptions}
                value={currentStoreId}
                onChange={setCurrentStore}
                className="w-40"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-gray-400" />
              <Select
                options={positionOptions}
                value={positionFilter}
                onChange={setPositionFilter}
                className="w-32"
              />
            </div>

            <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
              {(['week', 'month'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={cn(
                    'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                    viewMode === mode
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  )}
                >
                  {mode === 'week' ? '周视图' : '月视图'}
                </button>
              ))}
            </div>

            <div className="flex-1" />

            <Button variant="secondary" size="sm" onClick={copyLastWeekSchedule}>
              <Copy className="w-4 h-4 mr-1.5" />
              复制上周
            </Button>

            <Button variant="primary" size="sm" onClick={handlePublish}>
              <Send className="w-4 h-4 mr-1.5" />
              发布班表
            </Button>
          </div>
        </div>

        {weeklyGapSummary > 0 && (
          <div className="px-4 py-2 bg-red-50 border-b border-red-100 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <span className="text-sm font-medium text-red-700">
              本周共缺 {weeklyGapSummary} 个班次
            </span>
          </div>
        )}

        {highlight.employeeId && (
          <div className="px-4 py-2 bg-amber-50 border-b border-amber-100 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <span className="text-sm font-medium text-amber-700">
              已定位到相关员工和班次，点击空白处取消高亮
            </span>
            <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); clearHighlight(); }} className="ml-auto p-1 h-auto">
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        <div className="flex flex-1 overflow-hidden">
          <div className="w-72 border-r border-gray-200 bg-white flex flex-col">
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-gray-400" />
                <span className="font-medium text-gray-900">可用员工</span>
                <Badge variant="info" className="ml-auto">
                  {filteredEmployees.length}人
                </Badge>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {filteredEmployees.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-sm">
                  暂无可用员工
                </div>
              ) : (
                filteredEmployees.map((employee: Employee) => (
                  <EmployeeCard 
                    key={employee.id} 
                    employee={employee} 
                    isHighlighted={highlight.employeeId === employee.id}
                  />
                ))
              )}
            </div>
          </div>

          <div className="flex-1 overflow-x-auto p-4">
            <div className="grid grid-cols-7 gap-3 min-w-[900px]">
              {weekDates.map((date) => (
                <ScheduleCell 
                  key={date} 
                  date={date} 
                  isHighlightedDate={highlight.date === date}
                  highlightedEmployeeId={highlight.employeeId}
                  highlightedScheduleIds={highlight.scheduleIds || []}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <DragOverlay>
        {activeEmployee && (
          <div className="opacity-80 scale-105">
            <EmployeeCard employee={activeEmployee} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
