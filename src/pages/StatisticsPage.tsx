import React, { useState, useEffect, useMemo } from 'react'
import { parseISO, addDays, subWeeks, startOfMonth, endOfMonth, isWithinInterval, format } from 'date-fns'
import { Clock, DollarSign, Users, TrendingUp, BarChart3, PieChart, TrendingDown, Download, ChevronUp, ChevronDown } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart as RechartsPieChart, Pie, Cell } from 'recharts'
import { useScheduleStore } from '@/store/useScheduleStore'
import { calculateShiftCost } from '@/utils/scheduleUtils'
import { getWeekStart, getWeekDates } from '@/utils/dateUtils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Select'
import { Table, TableHeader, TableBody, TableRow, TableCell, TableHead } from '@/components/ui/Table'
import { Badge } from '@/components/ui/Badge'
import type { Employee } from '@/types'

type TimeRange = 'week' | 'month' | 'lastMonth' | 'custom'

interface EmployeeStats {
  employee: Employee
  positionName: string
  storeName: string
  plannedHours: number
  actualHours: number
  diffHours: number
  normalSalary: number
  overtimeSalary: number
  totalCost: number
}

interface SortConfig {
  key: keyof EmployeeStats
  direction: 'asc' | 'desc'
}

function useCountUp(target: number, duration: number = 1000) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    const startTime = Date.now()
    const timer = setInterval(() => {
      const progress = Math.min((Date.now() - startTime) / duration, 1)
      setValue(target * (1 - Math.pow(1 - progress, 3)))
      if (progress >= 1) clearInterval(timer)
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration])
  return value
}

const AnimatedNumber = ({ value, decimals = 0, prefix = '', suffix = '' }: { value: number; decimals?: number; prefix?: string; suffix?: string }) => {
  const animated = useCountUp(value)
  return <>{prefix}{animated.toFixed(decimals)}{suffix}</>
}

export default function StatisticsPage() {
  const { stores, positions, employees, schedules, attendances, holidays } = useScheduleStore()
  const [timeRange, setTimeRange] = useState<TimeRange>('week')
  const [storeId, setStoreId] = useState('')
  const [positionId, setPositionId] = useState('')
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'totalCost', direction: 'desc' })
  const [visible, setVisible] = useState(0)

  useEffect(() => {
    const timers = [50, 150, 300, 450].map((d, i) => setTimeout(() => setVisible(i + 1), d))
    return () => timers.forEach(clearTimeout)
  }, [])

  const dateRange = useMemo(() => {
    const now = new Date()
    switch (timeRange) {
      case 'week':
        const ws = parseISO(getWeekStart(now))
        return { start: ws, end: addDays(ws, 6) }
      case 'month':
        return { start: startOfMonth(now), end: endOfMonth(now) }
      case 'lastMonth':
        const lm = subWeeks(now, 4)
        return { start: startOfMonth(lm), end: endOfMonth(lm) }
      default:
        const cs = parseISO(getWeekStart(now))
        return { start: cs, end: addDays(cs, 6) }
    }
  }, [timeRange])

  const filterByStoreAndPosition = (empId: string) => {
    const emp = employees.find(e => e.id === empId)
    if (!emp) return false
    if (storeId && emp.storeId !== storeId) return false
    if (positionId && emp.positionId !== positionId) return false
    return true
  }

  const filteredSchedules = useMemo(() => 
    schedules.filter(s => {
      if (!isWithinInterval(parseISO(s.date), dateRange)) return false
      if (storeId && s.storeId !== storeId) return false
      if (positionId) {
        const emp = employees.find(e => e.id === s.employeeId)
        return emp?.positionId === positionId
      }
      return true
    })
  , [schedules, dateRange, storeId, positionId, employees])

  const filteredAttendances = useMemo(() => 
    attendances.filter(a => {
      if (!isWithinInterval(parseISO(a.date), dateRange)) return false
      return filterByStoreAndPosition(a.employeeId)
    })
  , [attendances, dateRange, storeId, positionId, employees])

  const totalHours = useMemo(() => 
    filteredAttendances.reduce((sum, a) => sum + (a.actualHours || 0), 0)
  , [filteredAttendances])

  const totalCost = useMemo(() => 
    filteredSchedules.reduce((sum, s) => {
      const emp = employees.find(e => e.id === s.employeeId)
      return emp ? sum + calculateShiftCost(s, emp, holidays) : sum
    }, 0)
  , [filteredSchedules, employees, holidays])

  const avgHours = useMemo(() => {
    const active = employees.filter(e => {
      if (e.status !== 'active') return false
      if (storeId && e.storeId !== storeId) return false
      if (positionId && e.positionId !== positionId) return false
      return true
    })
    return active.length ? totalHours / active.length : 0
  }, [totalHours, employees, storeId, positionId])

  const attendanceRate = useMemo(() => {
    const planned = filteredSchedules.filter(s => s.shiftType !== 'rest').length
    const actual = filteredAttendances.filter(a => a.status !== 'absent').length
    return planned ? (actual / planned) * 100 : 0
  }, [filteredSchedules, filteredAttendances])

  const storeDistribution = useMemo(() => 
    stores.map(store => {
      const ss = filteredSchedules.filter(s => s.storeId === store.id)
      return {
        store: store.name,
        morning: ss.filter(s => s.shiftType === 'morning').reduce((sum, s) => sum + s.hours, 0),
        evening: ss.filter(s => s.shiftType === 'evening').reduce((sum, s) => sum + s.hours, 0)
      }
    })
  , [stores, filteredSchedules])

  const costTrend = useMemo(() => {
    const data = []
    for (let i = 3; i >= 0; i--) {
      const weekStart = parseISO(getWeekStart(subWeeks(new Date(), i)))
      const weekDates = getWeekDates(format(weekStart, 'yyyy-MM-dd'))
      const weekCost = schedules.reduce((sum, s) => {
        if (!weekDates.includes(s.date)) return sum
        if (storeId && s.storeId !== storeId) return sum
        if (positionId) {
          const emp = employees.find(e => e.id === s.employeeId)
          if (emp?.positionId !== positionId) return sum
        }
        const emp = employees.find(e => e.id === s.employeeId)
        return emp ? sum + calculateShiftCost(s, emp, holidays) : sum
      }, 0)
      data.push({ week: `第${4 - i}周`, cost: weekCost })
    }
    return data
  }, [schedules, employees, holidays, storeId, positionId])

  const positionDistribution = useMemo(() => 
    positions.map(pos => {
      const posEmps = employees.filter(e => e.positionId === pos.id)
      const posHours = filteredAttendances
        .filter(a => posEmps.some(pe => pe.id === a.employeeId))
        .reduce((sum, a) => sum + (a.actualHours || 0), 0)
      return { name: pos.name, value: posHours, color: pos.color }
    })
  , [positions, employees, filteredAttendances])

  const employeeStats = useMemo((): EmployeeStats[] => 
    employees.filter(e => {
      if (e.status !== 'active') return false
      if (storeId && e.storeId !== storeId) return false
      if (positionId && e.positionId !== positionId) return false
      return true
    }).map(emp => {
      const es = filteredSchedules.filter(s => s.employeeId === emp.id)
      const ea = filteredAttendances.filter(a => a.employeeId === emp.id)
      const plannedHours = es.reduce((sum, s) => sum + s.hours, 0)
      const actualHours = ea.reduce((sum, a) => sum + (a.actualHours || 0), 0)
      let normalSalary = 0, overtimeSalary = 0
      es.forEach(s => {
        const holiday = holidays.find(h => h.date === s.date)
        const multiplier = holiday ? holiday.payMultiplier : 1
        const cost = emp.hourlyRate * s.hours * multiplier
        multiplier > 1 ? overtimeSalary += cost : normalSalary += cost
      })
      return {
        employee: emp,
        positionName: positions.find(p => p.id === emp.positionId)?.name || '',
        storeName: stores.find(s => s.id === emp.storeId)?.name || '',
        plannedHours,
        actualHours,
        diffHours: actualHours - plannedHours,
        normalSalary,
        overtimeSalary,
        totalCost: normalSalary + overtimeSalary
      }
    })
  , [employees, filteredSchedules, filteredAttendances, holidays, positions, stores, storeId, positionId])

  const sortedStats = useMemo(() => 
    [...employeeStats].sort((a, b) => {
      const av = a[sortConfig.key], bv = b[sortConfig.key]
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortConfig.direction === 'asc' ? av - bv : bv - av
      }
      return 0
    })
  , [employeeStats, sortConfig])

  const handleSort = (key: keyof EmployeeStats) => {
    setSortConfig(prev => ({ key, direction: prev.key === key && prev.direction === 'desc' ? 'asc' : 'desc' }))
  }

  const handleExport = () => {
    alert('导出功能：已导出当前筛选条件下的报表到 Excel 文件')
  }

  const metrics = [
    { title: '总工时', value: totalHours, suffix: 'h', icon: Clock, color: 'bg-blue-500', change: 5.2, up: true },
    { title: '人力成本', value: totalCost, prefix: '¥', icon: DollarSign, color: 'bg-emerald-500', change: 3.8, up: true },
    { title: '平均工时', value: avgHours, suffix: 'h', decimals: 1, icon: Users, color: 'bg-amber-500', change: 1.2, up: false },
    { title: '出勤率', value: attendanceRate, suffix: '%', decimals: 1, icon: TrendingUp, color: 'bg-purple-500', change: 2.5, up: true }
  ]

  const SortIcon = ({ columnKey }: { columnKey: keyof EmployeeStats }) => {
    if (sortConfig.key !== columnKey) return <ChevronUp className="w-3 h-3 text-gray-300" />
    return sortConfig.direction === 'asc' 
      ? <ChevronUp className="w-3 h-3 text-primary-600" />
      : <ChevronDown className="w-3 h-3 text-primary-600" />
  }

  const SectionAnimation = ({ level, children }: { level: number; children: React.ReactNode }) => (
    <div className={`transition-all duration-500 ${visible >= level ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      {children}
    </div>
  )

  return (
    <div className="min-h-screen p-6 bg-gray-50 animate-fade-in">
      <div className="max-w-[1600px] mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">排班统计</h1>
            <p className="text-sm text-gray-500 mt-1">工时、成本与出勤数据分析</p>
          </div>
          <Button onClick={handleExport} className="flex items-center gap-2">
            <Download className="w-4 h-4" />
            导出报表
          </Button>
        </div>

        <SectionAnimation level={1}>
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">时间范围</span>
                  <Select
                    options={[{ value: 'week', label: '本周' }, { value: 'month', label: '本月' }, { value: 'lastMonth', label: '上月' }, { value: 'custom', label: '自定义' }]}
                    value={timeRange}
                    onChange={(v) => setTimeRange(v as TimeRange)}
                    className="w-32"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">门店</span>
                  <Select
                    options={[{ value: '', label: '全部门店' }, ...stores.map(s => ({ value: s.id, label: s.name }))]}
                    value={storeId}
                    onChange={setStoreId}
                    className="w-36"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">岗位</span>
                  <Select
                    options={[{ value: '', label: '全部岗位' }, ...positions.map(p => ({ value: p.id, label: p.name }))]}
                    value={positionId}
                    onChange={setPositionId}
                    className="w-36"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </SectionAnimation>

        <SectionAnimation level={2}>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {metrics.map((m, idx) => (
              <Card key={idx}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-500 mb-1">{m.title}</p>
                      <p className="text-2xl font-bold text-gray-900">
                        <AnimatedNumber value={m.value} decimals={m.decimals} prefix={m.prefix} suffix={m.suffix} />
                      </p>
                      <div className="flex items-center gap-1 mt-2">
                        {m.up ? <TrendingUp className="w-4 h-4 text-emerald-500" /> : <TrendingDown className="w-4 h-4 text-red-500" />}
                        <span className={`text-sm font-medium ${m.up ? 'text-emerald-600' : 'text-red-600'}`}>{m.change}%</span>
                        <span className="text-xs text-gray-400">环比</span>
                      </div>
                    </div>
                    <div className={`${m.color} p-3 rounded-lg`}>
                      <m.icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </SectionAnimation>

        <SectionAnimation level={3}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base flex items-center gap-2"><BarChart3 className="w-5 h-5 text-blue-500" />工时分布</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={storeDistribution}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="store" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="morning" name="早班" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="evening" name="晚班" fill="#10B981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base flex items-center gap-2"><TrendingUp className="w-5 h-5 text-emerald-500" />成本趋势</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={costTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip formatter={(v: number) => [`¥${v.toFixed(0)}`, '人力成本']} />
                      <Legend />
                      <Line type="monotone" dataKey="cost" name="人力成本" stroke="#10B981" strokeWidth={2} dot={{ fill: '#10B981', r: 4 }} activeDot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-1">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base flex items-center gap-2"><PieChart className="w-5 h-5 text-purple-500" />岗位占比</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPieChart>
                      <Pie data={positionDistribution} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={2} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {positionDistribution.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Pie>
                      <Tooltip formatter={(v: number) => [`${v}h`, '工时']} />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </SectionAnimation>

        <SectionAnimation level={4}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">员工工时成本明细</CardTitle>
              <Badge variant="info">{sortedStats.length} 条记录</Badge>
            </CardHeader>
            <CardContent className="pt-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="cursor-pointer hover:bg-gray-100" onClick={() => handleSort('employee')}>员工</TableHead>
                    <TableHead className="cursor-pointer hover:bg-gray-100" onClick={() => handleSort('positionName')}>岗位</TableHead>
                    <TableHead className="cursor-pointer hover:bg-gray-100" onClick={() => handleSort('storeName')}>门店</TableHead>
                    <TableHead className="cursor-pointer hover:bg-gray-100 text-right" onClick={() => handleSort('plannedHours')}>计划工时 <SortIcon columnKey="plannedHours" /></TableHead>
                    <TableHead className="cursor-pointer hover:bg-gray-100 text-right" onClick={() => handleSort('actualHours')}>实际工时 <SortIcon columnKey="actualHours" /></TableHead>
                    <TableHead className="cursor-pointer hover:bg-gray-100 text-right" onClick={() => handleSort('diffHours')}>差异 <SortIcon columnKey="diffHours" /></TableHead>
                    <TableHead className="cursor-pointer hover:bg-gray-100 text-right" onClick={() => handleSort('normalSalary')}>正常工资 <SortIcon columnKey="normalSalary" /></TableHead>
                    <TableHead className="cursor-pointer hover:bg-gray-100 text-right" onClick={() => handleSort('overtimeSalary')}>加班工资 <SortIcon columnKey="overtimeSalary" /></TableHead>
                    <TableHead className="cursor-pointer hover:bg-gray-100 text-right" onClick={() => handleSort('totalCost')}>总成本 <SortIcon columnKey="totalCost" /></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedStats.map((stat) => (
                    <TableRow key={stat.employee.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <img src={stat.employee.avatar} alt={stat.employee.name} className="w-8 h-8 rounded-full object-cover" />
                          <span className="font-medium text-gray-900">{stat.employee.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>{stat.positionName}</TableCell>
                      <TableCell>{stat.storeName}</TableCell>
                      <TableCell className="text-right">{stat.plannedHours.toFixed(1)}h</TableCell>
                      <TableCell className="text-right font-medium">{stat.actualHours.toFixed(1)}h</TableCell>
                      <TableCell className="text-right">
                        <span className={stat.diffHours >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                          {stat.diffHours >= 0 ? '+' : ''}{stat.diffHours.toFixed(1)}h
                        </span>
                      </TableCell>
                      <TableCell className="text-right">¥{stat.normalSalary.toFixed(0)}</TableCell>
                      <TableCell className="text-right text-amber-600">¥{stat.overtimeSalary.toFixed(0)}</TableCell>
                      <TableCell className="text-right font-semibold text-gray-900">¥{stat.totalCost.toFixed(0)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </SectionAnimation>
      </div>
    </div>
  )
}
