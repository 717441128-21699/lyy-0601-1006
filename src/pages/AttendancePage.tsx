import React, { useState, useMemo } from 'react'
import { Upload, Download, Search, Filter, CheckCircle, XCircle, Clock, AlertTriangle, Calendar, X, ChevronLeft, ChevronRight, User, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/Card'
import { Table, TableHeader, TableBody, TableRow, TableCell, TableHead } from '@/components/ui/Table'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { Input } from '@/components/ui/Input'
import { useScheduleStore } from '@/store/useScheduleStore'
import { format, addDays, parseISO } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import type { Attendance, AttendanceStatus, Schedule } from '@/types'

interface AttendanceComparison {
  id: string
  date: string
  employeeId: string
  employeeName: string
  employeeAvatar?: string
  schedule?: Schedule
  attendance?: Attendance
  status: AttendanceStatus
  timeDiff: number
  lateMinutes?: number
  earlyMinutes?: number
}

const statusConfig: Record<AttendanceStatus, { label: string; variant: 'success' | 'warning' | 'danger' | 'info' | 'default'; bgColor: string }> = {
  normal: { label: '正常', variant: 'success', bgColor: 'bg-emerald-50' },
  late: { label: '迟到', variant: 'warning', bgColor: 'bg-amber-50' },
  early: { label: '早退', variant: 'warning', bgColor: 'bg-amber-50' },
  absent: { label: '缺勤', variant: 'danger', bgColor: 'bg-red-50' },
  overtime: { label: '加班', variant: 'info', bgColor: 'bg-purple-50' },
  pending: { label: '待确认', variant: 'default', bgColor: 'bg-gray-50' }
}

const calcMinutesDiff = (time1: string, time2: string) => {
  const [h1, m1] = time1.split(':').map(Number)
  const [h2, m2] = time2.split(':').map(Number)
  return (h1 * 60 + m1) - (h2 * 60 + m2)
}

export default function AttendancePage() {
  const { stores, employees, schedules, attendances, currentWeekStart, setCurrentWeek, importAttendance, markAttendanceStatus } = useScheduleStore()
  const [selectedStore, setSelectedStore] = useState('')
  const [selectedEmployee, setSelectedEmployee] = useState('')
  const [searchText, setSearchText] = useState('')
  const [notification, setNotification] = useState<{ type: 'success' | 'warning' | 'error'; message: string } | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState<AttendanceComparison | null>(null)
  const [markStatus, setMarkStatus] = useState<AttendanceStatus>('normal')
  const [markRemark, setMarkRemark] = useState('')
  const [markMinutes, setMarkMinutes] = useState('')

  const weekDates = useMemo(() => {
    const start = parseISO(currentWeekStart)
    return Array.from({ length: 7 }, (_, i) => format(addDays(start, i), 'yyyy-MM-dd'))
  }, [currentWeekStart])

  const filteredEmployees = useMemo(() => employees.filter(e => {
    if (selectedStore && e.storeId !== selectedStore) return false
    if (selectedEmployee && e.id !== selectedEmployee) return false
    if (searchText && !e.name.includes(searchText)) return false
    return e.status === 'active'
  }), [employees, selectedStore, selectedEmployee, searchText])

  const comparisons = useMemo<AttendanceComparison[]>(() => {
    const result: AttendanceComparison[] = []
    filteredEmployees.forEach(emp => {
      weekDates.forEach(date => {
        const schedule = schedules.find(s => s.employeeId === emp.id && s.date === date && s.shiftType !== 'rest')
        const attendance = attendances.find(a => a.employeeId === emp.id && a.date === date)
        if (schedule || attendance) {
          let status: AttendanceStatus = 'pending'
          let timeDiff = 0
          if (attendance) {
            status = attendance.status
            if (schedule && attendance.checkIn && attendance.checkOut) {
              const ps = schedule.startTime.split(':').map(Number), pe = schedule.endTime.split(':').map(Number)
              const as = attendance.checkIn.split(':').map(Number), ae = attendance.checkOut.split(':').map(Number)
              timeDiff = (ae[0] * 60 + ae[1] - as[0] * 60 - as[1]) - (pe[0] * 60 + pe[1] - ps[0] * 60 - ps[1])
            }
          } else if (schedule) status = 'absent'
          result.push({ id: `${emp.id}-${date}`, date, employeeId: emp.id, employeeName: emp.name, employeeAvatar: emp.avatar, schedule, attendance, status, timeDiff, lateMinutes: attendance?.lateMinutes, earlyMinutes: attendance?.earlyMinutes })
        }
      })
    })
    return result.sort((a, b) => a.date.localeCompare(b.date) || a.employeeName.localeCompare(b.employeeName))
  }, [filteredEmployees, weekDates, schedules, attendances])

  const stats = useMemo(() => {
    const expected = comparisons.filter(c => c.schedule).length
    const actual = comparisons.filter(c => c.attendance && c.status !== 'absent' && c.status !== 'pending').length
    const late = comparisons.filter(c => c.status === 'late').length
    const absent = comparisons.filter(c => c.status === 'absent').length
    const overtimeHours = comparisons.filter(c => c.status === 'overtime' && c.attendance?.actualHours && c.schedule).reduce((sum, c) => sum + (c.attendance!.actualHours! - c.schedule!.hours), 0)
    return { expected, actual, late, absent, overtimeHours }
  }, [comparisons])

  const showNotification = (type: 'success' | 'warning' | 'error', message: string) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), 3000)
  }

  const handleImport = () => {
    const data: Omit<Attendance, 'id'>[] = []
    filteredEmployees.slice(0, 5).forEach(emp => {
      weekDates.slice(0, 3).forEach(date => {
        const schedule = schedules.find(s => s.employeeId === emp.id && s.date === date && s.shiftType !== 'rest')
        if (schedule && !attendances.find(a => a.employeeId === emp.id && a.date === date)) {
          const so = Math.floor(Math.random() * 30) - 10, eo = Math.floor(Math.random() * 60) - 10
          const sm = Math.max(0, schedule.startTime.split(':').map(Number).reduce((h, m) => h * 60 + m) + so)
          const em = Math.min(1439, schedule.endTime.split(':').map(Number).reduce((h, m) => h * 60 + m) + eo)
          const ah = (em - sm) / 60
          let status: AttendanceStatus = 'normal'
          if (so > 5) status = 'late'
          else if (eo < -5) status = 'early'
          else if (ah > schedule.hours + 1) status = 'overtime'
          data.push({
            scheduleId: schedule.id, employeeId: emp.id, date,
            checkIn: `${String(Math.floor(sm / 60)).padStart(2, '0')}:${String(sm % 60).padStart(2, '0')}`,
            checkOut: `${String(Math.floor(em / 60)).padStart(2, '0')}:${String(em % 60).padStart(2, '0')}`,
            status, actualHours: Math.round(ah * 100) / 100
          })
        }
      })
    })
    importAttendance(data)
    showNotification('success', `成功导入 ${data.length} 条打卡记录`)
  }

  const handleMarkConfirm = () => {
    if (!selectedRecord) return
    const aid = selectedRecord.attendance?.id
    const minutes = markMinutes ? parseInt(markMinutes) : undefined
    if (aid) {
      markAttendanceStatus(aid, markStatus, markRemark, minutes)
    } else if (selectedRecord.schedule) {
      const attendanceData: Omit<Attendance, 'id'> = {
        scheduleId: selectedRecord.schedule.id,
        employeeId: selectedRecord.employeeId,
        date: selectedRecord.date,
        status: markStatus,
        note: markRemark
      }
      if (markStatus === 'late') {
        attendanceData.lateMinutes = minutes
      } else if (markStatus === 'early') {
        attendanceData.earlyMinutes = minutes
      }
      importAttendance([attendanceData])
    }
    setModalOpen(false)
    showNotification('success', '状态标记成功')
  }

  const formatDate = (d: string) => format(parseISO(d), 'MM月dd日', { locale: zhCN })
  const getDayName = (d: string) => ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][parseISO(d).getDay()]

  const StatCard = ({ title, value, unit, icon: Icon, color }: { title: string; value: string | number; unit: string; icon: LucideIcon; color: string }) => (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 mb-1">{title}</p>
            <p className={cn('text-2xl font-bold', color)}>{value}<span className="text-sm font-normal text-gray-500 ml-1">{unit}</span></p>
          </div>
          <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center', color.replace('text-', 'bg-').replace('600', '100'))}>
            <Icon className={cn('w-6 h-6', color)} />
          </div>
        </div>
      </CardContent>
    </Card>
  )

  const Avatar = ({ src, name }: { src?: string; name: string }) => src ? (
    <img src={src} alt={name} className="w-9 h-9 rounded-full object-cover" />
  ) : (
    <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center"><User className="w-4 h-4 text-gray-500" /></div>
  )

  const notifColors = {
    success: { bg: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-800', icon: 'text-emerald-500', Icon: CheckCircle },
    warning: { bg: 'bg-amber-50 border-amber-200', text: 'text-amber-800', icon: 'text-amber-500', Icon: AlertTriangle },
    error: { bg: 'bg-red-50 border-red-200', text: 'text-red-800', icon: 'text-red-500', Icon: XCircle }
  }

  return (
    <div className="h-full p-6 animate-fade-in">
      <div className="max-w-[1600px] mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">考勤对照</h1>
          <p className="text-sm text-gray-500 mt-1">对比计划班次与实际打卡，管理员工考勤状态</p>
        </div>

        <div className="grid grid-cols-5 gap-4 mb-6">
          <StatCard title="本周应出勤" value={stats.expected} unit="人次" icon={Calendar} color="text-gray-900" />
          <StatCard title="实际出勤" value={stats.actual} unit="人次" icon={CheckCircle} color="text-emerald-600" />
          <StatCard title="迟到" value={stats.late} unit="人次" icon={Clock} color="text-amber-600" />
          <StatCard title="缺勤" value={stats.absent} unit="人次" icon={XCircle} color="text-red-600" />
          <StatCard title="加班时长" value={stats.overtimeHours.toFixed(1)} unit="小时" icon={AlertTriangle} color="text-purple-600" />
        </div>

        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => setCurrentWeek(format(addDays(parseISO(currentWeekStart), -7), 'yyyy-MM-dd'))}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg min-w-[180px] justify-center">
                  <Calendar className="w-4 h-4 text-gray-500" />
                  <span className="text-sm font-medium text-gray-700">
                    {format(parseISO(weekDates[0]), 'MM月dd日', { locale: zhCN })} - {format(parseISO(weekDates[6]), 'MM月dd日', { locale: zhCN })}
                  </span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setCurrentWeek(format(addDays(parseISO(currentWeekStart), 7), 'yyyy-MM-dd'))}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
              <div className="w-40">
                <Select placeholder="选择门店" value={selectedStore} onChange={setSelectedStore} options={stores.map(s => ({ value: s.id, label: s.name }))} />
              </div>
              <div className="w-40">
                <Select placeholder="选择员工" value={selectedEmployee} onChange={setSelectedEmployee} options={employees.filter(e => e.status === 'active').map(e => ({ value: e.id, label: e.name }))} />
              </div>
              <div className="w-48">
                <Input placeholder="搜索员工姓名" value={searchText} onChange={setSearchText} icon={Search} />
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <Button variant="secondary" onClick={handleImport}><Upload className="w-4 h-4 mr-2" />导入打卡数据</Button>
                <Button onClick={() => showNotification('success', '报表导出成功，已保存到下载目录')}><Download className="w-4 h-4 mr-2" />导出报表</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>日期</TableHead>
                  <TableHead>员工</TableHead>
                  <TableHead>计划班次</TableHead>
                  <TableHead>实际打卡</TableHead>
                  <TableHead>差异</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {comparisons.map(record => {
                  const config = statusConfig[record.status]
                  const isLate = record.status === 'late'
                  const isEarly = record.status === 'early'
                  const lateMin = record.lateMinutes || (isLate && record.schedule && record.attendance?.checkIn ? calcMinutesDiff(record.attendance!.checkIn!, record.schedule!.startTime) : 0)
                  const earlyMin = record.earlyMinutes || (isEarly && record.schedule && record.attendance?.checkOut ? calcMinutesDiff(record.schedule!.endTime, record.attendance!.checkOut!) : 0)
                  return (
                    <TableRow key={record.id} className={cn(config.bgColor, 'hover:bg-opacity-70')}>
                      <TableCell>
                        <div className="font-medium text-gray-900">{formatDate(record.date)}</div>
                        <div className="text-xs text-gray-500">{getDayName(record.date)}</div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar src={record.employeeAvatar} name={record.employeeName} />
                          <span className="font-medium text-gray-900">{record.employeeName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {record.schedule ? (
                          <div>
                            <div className="text-sm font-medium text-gray-900">{record.schedule.startTime} - {record.schedule.endTime}</div>
                            <div className="text-xs text-gray-500">{record.schedule.hours}小时</div>
                          </div>
                        ) : <span className="text-gray-400">休息</span>}
                      </TableCell>
                      <TableCell>
                        {record.attendance?.checkIn && record.attendance?.checkOut ? (
                          <div>
                            <div className="text-sm font-medium">
                              <span className={cn(isLate && lateMin > 0 ? 'text-red-600' : 'text-gray-900')}>{record.attendance.checkIn}</span>
                              {' - '}
                              <span className={cn(isEarly && earlyMin > 0 ? 'text-red-600' : 'text-gray-900')}>{record.attendance.checkOut}</span>
                            </div>
                            <div className="text-xs text-gray-500">{record.attendance.actualHours?.toFixed(1)}小时</div>
                          </div>
                        ) : record.status === 'absent' ? (
                          <span className="text-red-600 font-medium">未打卡</span>
                        ) : <span className="text-gray-400">暂无数据</span>}
                      </TableCell>
                      <TableCell>
                        {record.status === 'late' && lateMin > 0 && <span className="text-red-600 font-medium">迟到 {lateMin} 分钟</span>}
                        {record.status === 'early' && earlyMin > 0 && <span className="text-red-600 font-medium">早退 {earlyMin} 分钟</span>}
                        {record.status === 'overtime' && record.timeDiff > 0 && <span className="text-purple-600 font-medium">+{(record.timeDiff / 60).toFixed(1)}小时</span>}
                        {record.status === 'normal' && <span className="text-emerald-600 font-medium">准时</span>}
                        {record.status === 'absent' && <span className="text-red-600 font-medium">—</span>}
                        {record.status === 'pending' && <span className="text-gray-400">待确认</span>}
                      </TableCell>
                      <TableCell><Badge variant={config.variant}>{config.label}</Badge></TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" onClick={() => {
                          setSelectedRecord(record)
                          setMarkStatus(record.status === 'pending' ? 'normal' : record.status)
                          setMarkRemark(record.attendance?.note || '')
                          const savedMinutes = record.status === 'late' ? record.lateMinutes : record.status === 'early' ? record.earlyMinutes : undefined
                          setMarkMinutes(savedMinutes ? String(savedMinutes) : '')
                          setModalOpen(true)
                        }}>
                          <Filter className="w-3.5 h-3.5 mr-1.5" />标记
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="标记考勤状态" footer={<>
        <Button variant="secondary" onClick={() => setModalOpen(false)}>取消</Button>
        <Button onClick={handleMarkConfirm}>确认</Button>
      </>}>
        {selectedRecord && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Avatar src={selectedRecord.employeeAvatar} name={selectedRecord.employeeName} />
              <div>
                <p className="font-medium text-gray-900">{selectedRecord.employeeName}</p>
                <p className="text-sm text-gray-500">{formatDate(selectedRecord.date)} {getDayName(selectedRecord.date)}</p>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">考勤状态</label>
              <Select value={markStatus} onChange={(v) => setMarkStatus(v as AttendanceStatus)} options={[
                { value: 'normal', label: '正常' }, { value: 'late', label: '迟到' },
                { value: 'early', label: '早退' }, { value: 'absent', label: '缺勤' }, { value: 'overtime', label: '加班' }
              ]} />
            </div>
            {(markStatus === 'late' || markStatus === 'early') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{markStatus === 'late' ? '迟到分钟数' : '早退分钟数'}</label>
                <Input type="number" placeholder="请输入分钟数" value={markMinutes} onChange={setMarkMinutes} />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">备注</label>
              <Input placeholder="请输入备注信息" value={markRemark} onChange={setMarkRemark} />
            </div>
          </div>
        )}
      </Modal>

      {notification && (
        <div className={cn('fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border animate-slide-in', notifColors[notification.type].bg)}>
          {(() => {
            const n = notifColors[notification.type]
            const Icon = n.Icon
            return <>
              <Icon className={cn('w-5 h-5 flex-shrink-0', n.icon)} />
              <p className={cn('text-sm font-medium', n.text)}>{notification.message}</p>
              <button onClick={() => setNotification(null)} className="p-1 rounded-md hover:bg-white/50"><X className="w-4 h-4" /></button>
            </>
          })()}
        </div>
      )}
    </div>
  )
}
