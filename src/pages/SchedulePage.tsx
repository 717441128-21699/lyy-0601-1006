import React, { useState } from 'react'
import { AlertTriangle, CheckCircle, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { WeeklyCalendar } from '@/components/schedule/WeeklyCalendar'

interface NotificationProps {
  type: 'success' | 'warning'
  message: string
  onClose: () => void
}

const Notification: React.FC<NotificationProps> = ({ type, message, onClose }) => {
  return (
    <div
      className={cn(
        'fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg',
        'animate-slide-in-right',
        type === 'success'
          ? 'bg-emerald-50 border border-emerald-200'
          : 'bg-amber-50 border border-amber-200'
      )}
    >
      {type === 'success' ? (
        <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
      ) : (
        <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
      )}
      <div className="flex-1">
        <p
          className={cn(
            'text-sm font-medium',
            type === 'success' ? 'text-emerald-800' : 'text-amber-800'
          )}
        >
          {message}
        </p>
      </div>
      <button
        onClick={onClose}
        className={cn(
          'p-1 rounded-md transition-colors',
          type === 'success'
            ? 'hover:bg-emerald-100 text-emerald-500'
            : 'hover:bg-amber-100 text-amber-500'
        )}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )
}

export default function SchedulePage() {
  const [showPublishSuccess, setShowPublishSuccess] = useState(false)
  const [hasOverHoursWarning, setHasOverHoursWarning] = useState(false)

  const handlePublish = () => {
    setShowPublishSuccess(true)
    setTimeout(() => setShowPublishSuccess(false), 3000)
  }

  const handleOverHoursWarning = (hasWarning: boolean) => {
    setHasOverHoursWarning(hasWarning)
  }

  return (
    <div className="h-full p-6 animate-fade-in">
      <div className="h-full max-w-[1600px] mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">排班管理</h1>
            <p className="text-sm text-gray-500 mt-1">
              拖拽员工卡片到日历中进行排班，支持早班和晚班
            </p>
          </div>
          <div className="flex items-center gap-3">
            {hasOverHoursWarning && (
              <Badge variant="warning" className="flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" />
                存在工时超限员工
              </Badge>
            )}
          </div>
        </div>

        <div className="h-[calc(100%-80px)]">
          <WeeklyCalendar
            onPublish={handlePublish}
            onOverHoursWarning={handleOverHoursWarning}
          />
        </div>
      </div>

      {showPublishSuccess && (
        <Notification
          type="success"
          message="班表发布成功！员工已收到通知"
          onClose={() => setShowPublishSuccess(false)}
        />
      )}

      {hasOverHoursWarning && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50">
          <Notification
            type="warning"
            message="部分员工本周工时超过40小时，请及时调整"
            onClose={() => setHasOverHoursWarning(false)}
          />
        </div>
      )}
    </div>
  )
}
