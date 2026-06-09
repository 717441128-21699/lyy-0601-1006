import React, { useState, useMemo } from 'react'
import { Calendar, ChevronLeft, ChevronRight, Store, Search, CheckCircle, Clock, XCircle, Users, Bell } from 'lucide-react'
import { format, addDays, parseISO } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Select } from '@/components/ui/Select'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableCell, TableHead } from '@/components/ui/Table'
import { useScheduleStore } from '@/store/useScheduleStore'
import type { PublishRecord } from '@/types'

export default function PublishRecordsPage() {
  const { 
    stores, 
    employees, 
    currentWeekStart, 
    setCurrentWeek, 
    getPublishRecords,
    markPublishRead,
    markPublishConfirmed
  } = useScheduleStore()
  const [selectedStore, setSelectedStore] = useState('')
  const [selectedWeek, setSelectedWeek] = useState(currentWeekStart)
  const [searchText, setSearchText] = useState('')
  const [expandedRecord, setExpandedRecord] = useState<string | null>(null)

  const weekDates = useMemo(() => {
    const start = parseISO(selectedWeek)
    return Array.from({ length: 7 }, (_, i) => format(addDays(start, i), 'yyyy-MM-dd'))
  }, [selectedWeek])

  const records = useMemo(() => {
    return getPublishRecords(selectedStore || undefined, selectedWeek)
  }, [getPublishRecords, selectedStore, selectedWeek])

  const filteredRecords = useMemo(() => {
    if (!searchText) return records
    return records.filter(r => {
      const publishedBy = r.publishedBy.toLowerCase()
      return publishedBy.includes(searchText.toLowerCase())
    })
  }, [records, searchText])

  const handlePrevWeek = () => {
    setSelectedWeek(format(addDays(parseISO(selectedWeek), -7), 'yyyy-MM-dd'))
  }

  const handleNextWeek = () => {
    setSelectedWeek(format(addDays(parseISO(selectedWeek), 7), 'yyyy-MM-dd'))
  }

  const formatDateLabel = (dateStr: string) => {
    const d = parseISO(dateStr)
    return format(d, 'MM月dd日', { locale: zhCN })
  }

  const formatDateTime = (isoStr: string) => {
    const d = parseISO(isoStr)
    return format(d, 'MM月dd日 HH:mm', { locale: zhCN })
  }

  const getEmployeeName = (employeeId: string) => {
    const emp = employees.find(e => e.id === employeeId)
    return emp?.name || '未知员工'
  }

  const getEmployeeAvatar = (employeeId: string) => {
    const emp = employees.find(e => e.id === employeeId)
    return emp?.avatar
  }

  const getStoreName = (storeId: string) => {
    const store = stores.find(s => s.id === storeId)
    return store?.name || '未知门店'
  }

  const toggleExpand = (recordId: string) => {
    setExpandedRecord(expandedRecord === recordId ? null : recordId)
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

  const stats = useMemo(() => {
    const totalRecords = records.length
    const totalEmployees = records.reduce((sum, r) => sum + r.employeeIds.length, 0)
    const totalRead = records.reduce((sum, r) => sum + r.readEmployeeIds.length, 0)
    const totalConfirmed = records.reduce((sum, r) => sum + r.confirmedEmployeeIds.length, 0)
    const totalUnconfirmed = totalEmployees - totalConfirmed
    return { totalRecords, totalEmployees, totalRead, totalConfirmed, totalUnconfirmed }
  }, [records])

  return (
    <div className="h-full p-6 animate-fade-in">
      <div className="max-w-[1600px] mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">发布通知记录</h1>
          <p className="text-sm text-gray-500 mt-1">查看班表发布历史、员工已读和确认状态</p>
        </div>

        <div className="grid grid-cols-5 gap-4 mb-6">
          <StatCard title="发布次数" value={stats.totalRecords} icon={Bell} color="text-primary-600" />
          <StatCard title="覆盖员工" value={stats.totalEmployees} icon={Users} color="text-gray-900" />
          <StatCard title="已读" value={stats.totalRead} icon={CheckCircle} color="text-emerald-600" />
          <StatCard title="已确认" value={stats.totalConfirmed} icon={CheckCircle} color="text-blue-600" />
          <StatCard title="未确认" value={stats.totalUnconfirmed} icon={XCircle} color="text-amber-600" />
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
                <Select placeholder="选择门店" value={selectedStore} onChange={setSelectedStore} options={[
                  { value: '', label: '全部门店' },
                  ...stores.map(s => ({ value: s.id, label: s.name }))
                ]} />
              </div>
              <div className="w-48">
                <Input placeholder="搜索发布人" value={searchText} onChange={setSearchText} icon={Search} />
              </div>
            </div>
          </CardContent>
        </Card>

        {filteredRecords.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <Bell className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">暂无发布记录</h3>
              <p className="text-sm text-gray-500">该时间段内没有班表发布记录</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredRecords.map((record) => (
              <Card key={record.id} className="overflow-hidden">
                <div 
                  className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => toggleExpand(record.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                        <Bell className="w-6 h-6 text-primary-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-900">{getStoreName(record.storeId)}</span>
                          <Badge variant="info">{record.weekStart.slice(0, 10)}</Badge>
                          <Badge variant="default">{record.scheduleCount} 个班次</Badge>
                        </div>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                          <span>发布人：{record.publishedBy}</span>
                          <span>发布时间：{formatDateTime(record.publishedAt)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <p className="text-lg font-bold text-gray-900">{record.employeeIds.length}</p>
                          <p className="text-xs text-gray-500">覆盖员工</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-emerald-600">{record.readEmployeeIds.length}</p>
                          <p className="text-xs text-gray-500">已读</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-blue-600">{record.confirmedEmployeeIds.length}</p>
                          <p className="text-xs text-gray-500">已确认</p>
                        </div>
                        <div className="text-center">
                          <p className="text-lg font-bold text-amber-600">{record.employeeIds.length - record.confirmedEmployeeIds.length}</p>
                          <p className="text-xs text-gray-500">未确认</p>
                        </div>
                      </div>
                      <ChevronRight className={cn(
                        'w-5 h-5 text-gray-400 transition-transform',
                        expandedRecord === record.id && 'rotate-90'
                      )} />
                    </div>
                  </div>
                </div>

                {expandedRecord === record.id && (
                  <div className="border-t border-gray-200">
                    <div className="p-4">
                      <div className="grid grid-cols-3 gap-6">
                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                            <Users className="w-4 h-4 text-gray-400" />
                            覆盖员工 ({record.employeeIds.length})
                          </h4>
                          <div className="space-y-2 max-h-60 overflow-y-auto">
                            {record.employeeIds.map(empId => (
                              <div key={empId} className="flex items-center gap-2 p-2 rounded-lg bg-gray-50">
                                {getEmployeeAvatar(empId) ? (
                                  <img src={getEmployeeAvatar(empId)!} alt="" className="w-6 h-6 rounded-full" />
                                ) : (
                                  <div className="w-6 h-6 rounded-full bg-gray-200" />
                                )}
                                <span className="text-sm text-gray-700">{getEmployeeName(empId)}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-emerald-500" />
                            已读员工 ({record.readEmployeeIds.length})
                          </h4>
                          <div className="space-y-2 max-h-60 overflow-y-auto">
                            {record.readEmployeeIds.length === 0 ? (
                              <p className="text-sm text-gray-400 p-2">暂无已读员工</p>
                            ) : (
                              record.readEmployeeIds.map(empId => (
                                <div key={empId} className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50">
                                  {getEmployeeAvatar(empId) ? (
                                    <img src={getEmployeeAvatar(empId)!} alt="" className="w-6 h-6 rounded-full" />
                                  ) : (
                                    <div className="w-6 h-6 rounded-full bg-gray-200" />
                                  )}
                                  <span className="text-sm text-gray-700">{getEmployeeName(empId)}</span>
                                  <CheckCircle className="w-4 h-4 text-emerald-500 ml-auto" />
                                </div>
                              ))
                            )}
                          </div>
                        </div>

                        <div>
                          <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                            <Clock className="w-4 h-4 text-amber-500" />
                            未确认员工 ({record.employeeIds.length - record.confirmedEmployeeIds.length})
                          </h4>
                          <div className="space-y-2 max-h-60 overflow-y-auto">
                            {record.employeeIds
                              .filter(empId => !record.confirmedEmployeeIds.includes(empId))
                              .map(empId => (
                                <div key={empId} className="flex items-center gap-2 p-2 rounded-lg bg-amber-50">
                                  {getEmployeeAvatar(empId) ? (
                                    <img src={getEmployeeAvatar(empId)!} alt="" className="w-6 h-6 rounded-full" />
                                  ) : (
                                    <div className="w-6 h-6 rounded-full bg-gray-200" />
                                  )}
                                  <span className="text-sm text-gray-700">{getEmployeeName(empId)}</span>
                                  <XCircle className="w-4 h-4 text-amber-500 ml-auto" />
                                </div>
                              ))
                            }
                            {record.employeeIds.filter(empId => !record.confirmedEmployeeIds.includes(empId)).length === 0 && (
                              <p className="text-sm text-gray-400 p-2">所有员工已确认</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
