import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, Calendar, ChevronLeft, ChevronRight, Store, Users, Clock, AlertCircle, ExternalLink, Search, Filter, Move, Trash2, CheckCircle, Coffee } from 'lucide-react'
import { format, addDays, parseISO } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Select } from '@/components/ui/Select'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { useScheduleStore } from '@/store/useScheduleStore'
import { getWeekStart } from '@/utils/dateUtils'
import type { ScheduleConflict, ConflictType } from '@/types'

const conflictTypeConfig: Record<ConflictType, { label: string; color: string; icon: React.ElementType }> = {
  consecutive_shifts: { label: '早晚班连排', color: 'text-red-600', icon: Clock },
  cross_store: { label: '跨门店排班', color: 'text-amber-600', icon: Store },
  over_hours: { label: '工时超限', color: 'text-red-600', icon: AlertCircle },
  duplicate_shift: { label: '重复排班', color: 'text-red-600', icon: AlertTriangle }
}

const severityConfig = {
  high: { label: '高风险', variant: 'danger' as const, bgColor: 'bg-red-50', borderColor: 'border-red-200' },
  medium: { label: '中风险', variant: 'warning' as const, bgColor: 'bg-amber-50', borderColor: 'border-amber-200' },
  low: { label: '低风险', variant: 'info' as const, bgColor: 'bg-blue-50', borderColor: 'border-blue-200' }
}

export default function ScheduleConflictsPage() {
  const navigate = useNavigate()
  const { 
    stores, 
    employees, 
    currentWeekStart, 
    setCurrentWeek, 
    getScheduleConflicts, 
    setCurrentStore,
    setHighlight,
    moveSchedule,
    setScheduleToRest,
    deleteSchedule
  } = useScheduleStore()
  const [selectedStore, setSelectedStore] = useState('')
  const [selectedType, setSelectedType] = useState<string>('')
  const [searchText, setSearchText] = useState('')
  const [notification, setNotification] = useState<{ type: 'success' | 'warning' | 'error'; message: string } | null>(null)
  const [showMoveModal, setShowMoveModal] = useState(false)
  const [selectedConflict, setSelectedConflict] = useState<ScheduleConflict | null>(null)
  const [targetDate, setTargetDate] = useState('')

  const weekDates = useMemo(() => {
    const start = parseISO(currentWeekStart)
    return Array.from({ length: 7 }, (_, i) => format(addDays(start, i), 'yyyy-MM-dd'))
  }, [currentWeekStart])

  const allConflicts = useMemo(() => getScheduleConflicts(currentWeekStart), [currentWeekStart, getScheduleConflicts])

  const filteredConflicts = useMemo(() => {
    return allConflicts.filter(conflict => {
      if (selectedStore) {
        const emp = employees.find(e => e.id === conflict.employeeId)
        if (emp?.storeId !== selectedStore) return false
      }
      if (selectedType && conflict.type !== selectedType) return false
      if (searchText && !conflict.employeeName.includes(searchText) && !conflict.description.includes(searchText)) return false
      return true
    })
  }, [allConflicts, selectedStore, selectedType, searchText, employees])

  const stats = useMemo(() => {
    const total = allConflicts.length
    const high = allConflicts.filter(c => c.severity === 'high').length
    const medium = allConflicts.filter(c => c.severity === 'medium').length
    const byType = {
      consecutive_shifts: allConflicts.filter(c => c.type === 'consecutive_shifts').length,
      cross_store: allConflicts.filter(c => c.type === 'cross_store').length,
      over_hours: allConflicts.filter(c => c.type === 'over_hours').length,
      duplicate_shift: allConflicts.filter(c => c.type === 'duplicate_shift').length
    }
    return { total, high, medium, byType }
  }, [allConflicts])

  const handlePrevWeek = () => {
    setCurrentWeek(format(addDays(parseISO(currentWeekStart), -7), 'yyyy-MM-dd'))
  }

  const handleNextWeek = () => {
    setCurrentWeek(format(addDays(parseISO(currentWeekStart), 7), 'yyyy-MM-dd'))
  }

  const handleJumpToCalendar = (conflict: ScheduleConflict) => {
    setCurrentStore(employees.find(e => e.id === conflict.employeeId)?.storeId || '')
    const conflictDate = conflict.type === 'over_hours' ? weekDates[0] : conflict.date
    const weekStartDate = getWeekStart(parseISO(conflictDate))
    setCurrentWeek(weekStartDate)
    setHighlight({
      employeeId: conflict.employeeId,
      scheduleIds: conflict.relatedScheduleIds,
      date: conflict.type === 'over_hours' ? undefined : conflict.date
    })
    navigate('/')
  }

  const showNotification = (type: 'success' | 'warning' | 'error', message: string) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), 3000)
  }

  const handleOpenMoveModal = (conflict: ScheduleConflict) => {
    if (conflict.relatedScheduleIds.length === 0) return
    setSelectedConflict(conflict)
    setTargetDate(conflict.date)
    setShowMoveModal(true)
  }

  const handleMoveSchedule = () => {
    if (!selectedConflict || !targetDate) return
    const scheduleId = selectedConflict.relatedScheduleIds[0]
    moveSchedule(scheduleId, targetDate)
    setShowMoveModal(false)
    setSelectedConflict(null)
    showNotification('success', `班次已移动到 ${format(parseISO(targetDate), 'MM月dd日', { locale: zhCN })}`)
  }

  const handleSetRest = (conflict: ScheduleConflict) => {
    if (conflict.relatedScheduleIds.length === 0) return
    const scheduleId = conflict.relatedScheduleIds[0]
    setScheduleToRest(scheduleId)
    showNotification('success', '班次已改为休息')
  }

  const handleDeleteSchedule = (conflict: ScheduleConflict) => {
    if (conflict.relatedScheduleIds.length === 0) return
    const scheduleId = conflict.relatedScheduleIds[0]
    deleteSchedule(scheduleId)
    showNotification('success', '班次已删除')
  }

  const formatDateLabel = (dateStr: string) => {
    const d = parseISO(dateStr)
    const dayNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
    return `${format(d, 'MM月dd日', { locale: zhCN })} ${dayNames[d.getDay()]}`
  }

  const StatCard = ({ title, value, icon: Icon, color }: { title: string; value: string | number; icon: React.ElementType; color: string }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">{title}</p>
            <p className={`text-2xl font-bold ${color}`}>{value}</p>
          </div>
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color.replace('text-', 'bg-').replace('600', '100')}`}>
            <Icon className={`w-6 h-6 ${color}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  )

  return (
    <div className="h-full p-6 animate-fade-in">
      <div className="max-w-[1600px] mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">排班冲突检查</h1>
          <p className="text-sm text-gray-500 mt-1">自动检测排班风险，包括早晚班连排、跨门店排班、工时超限等</p>
        </div>

        <div className="grid grid-cols-5 gap-4 mb-6">
          <StatCard title="风险总数" value={stats.total} icon={AlertTriangle} color="text-red-600" />
          <StatCard title="高风险" value={stats.high} icon={AlertCircle} color="text-red-600" />
          <StatCard title="中风险" value={stats.medium} icon={AlertTriangle} color="text-amber-600" />
          <StatCard title="早晚班连排" value={stats.byType.consecutive_shifts} icon={Clock} color="text-orange-600" />
          <StatCard title="工时超限" value={stats.byType.over_hours} icon={AlertCircle} color="text-red-600" />
        </div>

        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={handlePrevWeek}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg min-w-[180px] justify-center">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">
                    {format(parseISO(weekDates[0]), 'MM月dd日', { locale: zhCN })} - {format(parseISO(weekDates[6]), 'MM月dd日', { locale: zhCN })}
                  </span>
                </div>
                <Button variant="ghost" size="sm" onClick={handleNextWeek}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
              <div className="w-40">
                <Select placeholder="选择门店" value={selectedStore} onChange={setSelectedStore} options={stores.map(s => ({ value: s.id, label: s.name }))} />
              </div>
              <div className="w-40">
                <Select placeholder="风险类型" value={selectedType} onChange={setSelectedType} options={[
                  { value: '', label: '全部类型' },
                  { value: 'consecutive_shifts', label: '早晚班连排' },
                  { value: 'cross_store', label: '跨门店排班' },
                  { value: 'over_hours', label: '工时超限' },
                  { value: 'duplicate_shift', label: '重复排班' }
                ]} />
              </div>
              <div className="w-48">
                <Input placeholder="搜索员工或描述" value={searchText} onChange={setSearchText} icon={Search} />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          {filteredConflicts.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-emerald-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">本周暂无排班冲突</h3>
                <p className="text-sm text-gray-500">所有排班符合规则，继续保持！</p>
              </CardContent>
            </Card>
          ) : (
            filteredConflicts.map((conflict) => {
              const typeConfig = conflictTypeConfig[conflict.type]
              const sevConfig = severityConfig[conflict.severity]
              const employee = employees.find(e => e.id === conflict.employeeId)
              const store = stores.find(s => s.id === employee?.storeId)
              const TypeIcon = typeConfig.icon

              return (
                <Card 
                  key={conflict.id} 
                  className={`${sevConfig.bgColor} border ${sevConfig.borderColor} hover:shadow-md transition-shadow`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${typeConfig.color.replace('text-', 'bg-').replace('600', '100')}`}>
                        <TypeIcon className={`w-6 h-6 ${typeConfig.color}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={sevConfig.variant}>{sevConfig.label}</Badge>
                          <Badge variant="default">{typeConfig.label}</Badge>
                          {store && <Badge variant="info">{store.name}</Badge>}
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-medium text-gray-900">{conflict.employeeName}</span>
                          <span className="text-sm text-gray-500">
                            {conflict.type === 'over_hours' 
                              ? `本周（${formatDateLabel(weekDates[0])} - ${formatDateLabel(weekDates[6])}）`
                              : formatDateLabel(conflict.date)
                            }
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{conflict.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {conflict.type !== 'over_hours' && (
                          <>
                            <Button 
                              variant="secondary" 
                              size="sm"
                              onClick={() => handleOpenMoveModal(conflict)}
                              className="flex items-center gap-1.5"
                              title="移动到指定日期"
                            >
                              <Move className="w-3.5 h-3.5" />
                              移动
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleSetRest(conflict)}
                              className="flex items-center gap-1.5 text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                              title="改为休息"
                            >
                              <Coffee className="w-3.5 h-3.5" />
                              改休息
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleDeleteSchedule(conflict)}
                              className="flex items-center gap-1.5 text-red-600 hover:text-red-700 hover:bg-red-50"
                              title="删除班次"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              删除
                            </Button>
                          </>
                        )}
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleJumpToCalendar(conflict)}
                          className="flex items-center gap-1.5"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          跳转日历
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      </div>

      <Modal
        open={showMoveModal}
        onClose={() => {
          setShowMoveModal(false)
          setSelectedConflict(null)
        }}
        title="移动班次"
        footer={
          <>
            <Button 
              variant="secondary" 
              onClick={() => {
                setShowMoveModal(false)
                setSelectedConflict(null)
              }}
            >
              取消
            </Button>
            <Button onClick={handleMoveSchedule}>确认移动</Button>
          </>
        }
      >
        <div className="space-y-4">
          {selectedConflict && (
            <>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  将 <strong>{selectedConflict.employeeName}</strong> 的班次从{' '}
                  <strong>{format(parseISO(selectedConflict.date), 'MM月dd日', { locale: zhCN })}</strong>{' '}
                  移动到目标日期。
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">目标日期</label>
                <Input
                  type="date"
                  value={targetDate}
                  onChange={(value) => setTargetDate(value)}
                />
                <p className="text-xs text-gray-500 mt-1">
                  {format(parseISO(targetDate), 'yyyy年MM月dd日', { locale: zhCN })}
                </p>
              </div>
            </>
          )}
        </div>
      </Modal>
    </div>
  )
}
