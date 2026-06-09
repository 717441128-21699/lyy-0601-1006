import React, { useState } from 'react'
import { AlertTriangle, CheckCircle, X, CalendarRange, Sun, Moon, Briefcase } from 'lucide-react'
import { format, addDays, parseISO } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { useScheduleStore } from '@/store/useScheduleStore'
import { WeeklyCalendar } from '@/components/schedule/WeeklyCalendar'
import type { HolidayType } from '@/types'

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
  const { currentWeekStart, setHolidayBatch } = useScheduleStore()
  const [showPublishSuccess, setShowPublishSuccess] = useState(false)
  const [hasOverHoursWarning, setHasOverHoursWarning] = useState(false)
  const [showBatchModal, setShowBatchModal] = useState(false)
  const [batchStartDate, setBatchStartDate] = useState(currentWeekStart)
  const [batchEndDate, setBatchEndDate] = useState(format(addDays(parseISO(currentWeekStart), 6), 'yyyy-MM-dd'))
  const [batchType, setBatchType] = useState<HolidayType>('rest')
  const [batchName, setBatchName] = useState('')
  const [batchPayMultiplier, setBatchPayMultiplier] = useState('')

  const handlePublish = () => {
    setShowPublishSuccess(true)
    setTimeout(() => setShowPublishSuccess(false), 3000)
  }

  const handleOverHoursWarning = (hasWarning: boolean) => {
    setHasOverHoursWarning(hasWarning)
  }

  const handleOpenBatchModal = () => {
    setBatchStartDate(currentWeekStart)
    setBatchEndDate(format(addDays(parseISO(currentWeekStart), 6), 'yyyy-MM-dd'))
    setBatchType('rest')
    setBatchName('')
    setBatchPayMultiplier('')
    setShowBatchModal(true)
  }

  const handleBatchConfirm = () => {
    const multiplier = batchPayMultiplier ? parseFloat(batchPayMultiplier) : undefined
    setHolidayBatch(batchStartDate, batchEndDate, batchType, batchName || undefined, multiplier)
    setShowBatchModal(false)
  }

  const formatDateLabel = (date: string) => {
    return format(parseISO(date), 'yyyy年MM月dd日', { locale: zhCN })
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
            <Button variant="secondary" onClick={handleOpenBatchModal}>
              <CalendarRange className="w-4 h-4 mr-1.5" />
              批量设置节假日
            </Button>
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

      <Modal
        open={showBatchModal}
        onClose={() => setShowBatchModal(false)}
        title="批量设置节假日"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowBatchModal(false)}>取消</Button>
            <Button onClick={handleBatchConfirm}>确认设置</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="p-3 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600">选择日期范围和类型，批量设置休息日、法定节假日或普通工作日。设置后日历背景、工资倍率和统计页成本将同步变化。</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">开始日期</label>
              <Input
                type="date"
                value={batchStartDate}
                onChange={(value) => setBatchStartDate(value)}
              />
              <p className="text-xs text-gray-500 mt-1">{formatDateLabel(batchStartDate)}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">结束日期</label>
              <Input
                type="date"
                value={batchEndDate}
                onChange={(value) => setBatchEndDate(value)}
              />
              <p className="text-xs text-gray-500 mt-1">{formatDateLabel(batchEndDate)}</p>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">日期类型</label>
            <div className="grid grid-cols-3 gap-3">
              {(['rest', 'legal', 'workday'] as const).map((type) => {
                const configs = {
                  rest: { label: '休息日', icon: Moon, color: 'blue', multiplier: 2 },
                  legal: { label: '法定节假日', icon: Sun, color: 'red', multiplier: 3 },
                  workday: { label: '普通工作日', icon: Briefcase, color: 'gray', multiplier: 1 }
                }
                const config = configs[type]
                const Icon = config.icon
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => {
                      setBatchType(type)
                      setBatchPayMultiplier(String(config.multiplier))
                    }}
                    className={cn(
                      'flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all',
                      batchType === type
                        ? 'border-primary-400 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    )}
                  >
                    <Icon className={cn(
                      'w-6 h-6',
                      config.color === 'blue' ? 'text-blue-500' :
                      config.color === 'red' ? 'text-red-500' : 'text-gray-500'
                    )} />
                    <span className="text-sm font-medium">{config.label}</span>
                    <span className="text-xs text-gray-500">x{config.multiplier}工资</span>
                  </button>
                )
              })}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">名称（可选）</label>
            <Input
              placeholder="如：春节、国庆、公司年假等"
              value={batchName}
              onChange={(value) => setBatchName(value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">工资倍率</label>
            <Input
              type="number"
              step="0.5"
              min="1"
              placeholder="默认：休息日2倍，节假日3倍"
              value={batchPayMultiplier}
              onChange={(value) => setBatchPayMultiplier(value)}
            />
          </div>
        </div>
      </Modal>
    </div>
  )
}
