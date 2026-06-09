import React from 'react'
import { useDraggable } from '@dnd-kit/core'
import { AlertTriangle, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { useScheduleStore } from '@/store/useScheduleStore'
import { calculateWeeklyHours, isOverHours } from '@/utils/scheduleUtils'
import type { Employee, Position } from '@/types'

interface EmployeeCardProps {
  employee: Employee
  isHighlighted?: boolean
}

export const EmployeeCard: React.FC<EmployeeCardProps> = ({ employee, isHighlighted = false }) => {
  const { positions, schedules, currentWeekStart } = useScheduleStore()

  const position = positions.find((p: Position) => p.id === employee.positionId)
  const weeklyHours = calculateWeeklyHours(employee.id, schedules, currentWeekStart)
  const overHours = isOverHours(weeklyHours)

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: employee.id,
    data: {
      type: 'employee',
      employee
    }
  })

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0) scale(${isDragging ? 1.05 : 1})`,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 50 : 'auto'
      }
    : undefined

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(
        'flex items-center gap-3 p-3 rounded-lg border bg-white cursor-grab active:cursor-grabbing',
        'transition-all duration-200 hover:shadow-md hover:border-gray-300',
        isDragging && 'shadow-xl border-primary-400 ring-2 ring-primary-200',
        overHours && 'border-red-300 bg-red-50',
        isHighlighted && 'ring-4 ring-amber-400 border-amber-500 bg-amber-50 scale-105 shadow-lg'
      )}
    >
      {employee.avatar ? (
        <img
          src={employee.avatar}
          alt={employee.name}
          className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm"
        />
      ) : (
        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
          <User className="w-5 h-5 text-gray-400" />
        </div>
      )}

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-gray-900 truncate">{employee.name}</span>
          {overHours && (
            <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
          )}
        </div>
        <div className="flex items-center gap-2 mt-1">
          {position && (
            <Badge
              className="text-xs"
              style={{ backgroundColor: `${position.color}20`, color: position.color, borderColor: `${position.color}40` }}
            >
              {position.name}
            </Badge>
          )}
          <span
            className={cn(
              'text-xs font-medium',
              overHours ? 'text-red-600' : 'text-gray-500'
            )}
          >
            {weeklyHours.toFixed(1)}h/40h
          </span>
        </div>
      </div>
    </div>
  )
}
