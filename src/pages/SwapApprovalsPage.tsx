import React, { useState, useMemo } from 'react'
import { ArrowRightLeft, Check, X, Plus, Calendar, Clock, User, MessageSquare, CheckCircle, XCircle } from 'lucide-react'
import { format } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import { useScheduleStore } from '@/store/useScheduleStore'
import { Card, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Select, SelectOption } from '@/components/ui/Select'
import { Input } from '@/components/ui/Input'
import type { SwapRequest, Employee, Schedule, SwapRequestStatus, ShiftType } from '@/types'

const CURRENT_USER_ID = 'emp-1'
const shiftLabels: Record<ShiftType, string> = { morning: '早班', evening: '晚班', rest: '休息' }
const statusMap: Record<SwapRequestStatus, { label: string; variant: 'success' | 'warning' | 'danger' }> = {
  pending: { label: '待审批', variant: 'warning' },
  approved: { label: '已通过', variant: 'success' },
  rejected: { label: '已拒绝', variant: 'danger' }
}

const Notification: React.FC<{ type: 'success' | 'error'; message: string; onClose: () => void }> = ({ type, message, onClose }) => (
  <div className="fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg bg-white border animate-slide-in">
    {type === 'success' ? <CheckCircle className="w-5 h-5 text-emerald-500" /> : <XCircle className="w-5 h-5 text-red-500" />}
    <p className={`text-sm font-medium ${type === 'success' ? 'text-emerald-800' : 'text-red-800'}`}>{message}</p>
    <button onClick={onClose} className={`p-1 rounded-md ${type === 'success' ? 'hover:bg-emerald-100 text-emerald-500' : 'hover:bg-red-100 text-red-500'}`}>
      <X className="w-4 h-4" />
    </button>
  </div>
)

export default function SwapApprovalsPage() {
  const { swapRequests, employees, schedules, createSwapRequest, approveSwapRequest, rejectSwapRequest } = useScheduleStore()
  const [activeTab, setActiveTab] = useState('pending')
  const [approvalModal, setApprovalModal] = useState<{ open: boolean; request: SwapRequest | null; action: 'approve' | 'reject' | null }>({ open: false, request: null, action: null })
  const [rejectReason, setRejectReason] = useState('')
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [formData, setFormData] = useState({ myScheduleId: '', targetEmployeeId: '', targetScheduleId: '', reason: '' })

  const pendingCount = useMemo(() => swapRequests.filter(r => r.status === 'pending').length, [swapRequests])

  const filteredRequests = useMemo(() => {
    switch (activeTab) {
      case 'pending': return swapRequests.filter(r => r.status === 'pending')
      case 'approved': return swapRequests.filter(r => r.status === 'approved')
      case 'rejected': return swapRequests.filter(r => r.status === 'rejected')
      case 'my': return swapRequests.filter(r => r.requesterId === CURRENT_USER_ID)
      default: return swapRequests
    }
  }, [swapRequests, activeTab])

  const empMap = useMemo(() => {
    const m: Record<string, Employee> = {}
    employees.forEach(e => { m[e.id] = e })
    return m
  }, [employees])

  const schedMap = useMemo(() => {
    const m: Record<string, Schedule> = {}
    schedules.forEach(s => { m[s.id] = s })
    return m
  }, [schedules])

  const mySchedules = useMemo(() => schedules
    .filter(s => s.employeeId === CURRENT_USER_ID && s.shiftType !== 'rest' && s.status === 'published')
    .map(s => ({ value: s.id, label: `${format(new Date(s.date), 'MM月dd日 EEEE', { locale: zhCN })} - ${shiftLabels[s.shiftType]}` }))
  , [schedules])

  const targetSchedules = useMemo(() => {
    if (!formData.targetEmployeeId) return []
    return schedules
      .filter(s => s.employeeId === formData.targetEmployeeId && s.shiftType !== 'rest' && s.status === 'published')
      .map(s => ({ value: s.id, label: `${format(new Date(s.date), 'MM月dd日 EEEE', { locale: zhCN })} - ${shiftLabels[s.shiftType]}` }))
  }, [schedules, formData.targetEmployeeId])

  const otherEmployees = useMemo(() => employees
    .filter(e => e.id !== CURRENT_USER_ID && e.status === 'active')
    .map(e => ({ value: e.id, label: e.name }))
  , [employees])

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), 3000)
  }

  const handleConfirmApproval = () => {
    if (!approvalModal.request) return
    if (approvalModal.action === 'reject' && !rejectReason.trim()) {
      showNotification('error', '请填写拒绝原因')
      return
    }
    if (approvalModal.action === 'approve') {
      approveSwapRequest(approvalModal.request.id, CURRENT_USER_ID)
      showNotification('success', '调班申请已批准，排班已同步')
    } else {
      rejectSwapRequest(approvalModal.request.id, CURRENT_USER_ID, rejectReason)
      showNotification('success', '调班申请已拒绝')
    }
    setApprovalModal({ open: false, request: null, action: null })
  }

  const handleCreateSwap = () => {
    if (!formData.myScheduleId || !formData.targetEmployeeId || !formData.targetScheduleId || !formData.reason.trim()) {
      showNotification('error', '请填写完整信息')
      return
    }
    const mySchedule = schedMap[formData.myScheduleId]
    const targetSchedule = schedMap[formData.targetScheduleId]
    if (!mySchedule || !targetSchedule) return
    createSwapRequest({
      requesterId: CURRENT_USER_ID,
      targetId: formData.targetEmployeeId,
      requesterScheduleId: formData.myScheduleId,
      targetScheduleId: formData.targetScheduleId,
      requesterDate: mySchedule.date,
      targetDate: targetSchedule.date,
      reason: formData.reason
    })
    showNotification('success', '调班申请已提交')
    setCreateModalOpen(false)
    setFormData({ myScheduleId: '', targetEmployeeId: '', targetScheduleId: '', reason: '' })
  }

  const getShift = (eId: string, date: string) => schedules.find(s => s.employeeId === eId && s.date === date)

  const renderCard = (request: SwapRequest) => {
    const requester = empMap[request.requesterId]
    const target = empMap[request.targetId]
    const rShift = getShift(request.requesterId, request.requesterDate)
    const tShift = getShift(request.targetId, request.targetDate)
    const status = statusMap[request.status]

    return (
      <Card key={request.id} className="mb-4 animate-fade-in">
        <CardContent className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center">
              <div className="flex flex-col items-center">
                <img src={requester?.avatar} alt={requester?.name} className="w-10 h-10 rounded-full object-cover" />
                <span className="text-xs text-gray-600 mt-1">{requester?.name}</span>
              </div>
              <div className="mx-3 p-2 bg-primary-50 rounded-full">
                <ArrowRightLeft className="w-4 h-4 text-primary-600" />
              </div>
              <div className="flex flex-col items-center">
                <img src={target?.avatar} alt={target?.name} className="w-10 h-10 rounded-full object-cover" />
                <span className="text-xs text-gray-600 mt-1">{target?.name}</span>
              </div>
            </div>
            <Badge variant={status.variant}>{status.label}</Badge>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2"><User className="w-3.5 h-3.5" /><span className="font-medium">{requester?.name}</span></div>
              <div className="flex items-center gap-2 text-sm text-gray-700 mb-1"><Calendar className="w-3.5 h-3.5" /><span>{format(new Date(request.requesterDate), 'MM月dd日 EEEE', { locale: zhCN })}</span></div>
              <div className="flex items-center gap-2 text-sm text-gray-700"><Clock className="w-3.5 h-3.5" /><span>{shiftLabels[rShift?.shiftType || 'rest']}</span>{rShift?.shiftType !== 'rest' && <span className="text-gray-400">({rShift?.startTime}-{rShift?.endTime})</span>}</div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-gray-600 mb-2"><User className="w-3.5 h-3.5" /><span className="font-medium">{target?.name}</span></div>
              <div className="flex items-center gap-2 text-sm text-gray-700 mb-1"><Calendar className="w-3.5 h-3.5" /><span>{format(new Date(request.targetDate), 'MM月dd日 EEEE', { locale: zhCN })}</span></div>
              <div className="flex items-center gap-2 text-sm text-gray-700"><Clock className="w-3.5 h-3.5" /><span>{shiftLabels[tShift?.shiftType || 'rest']}</span>{tShift?.shiftType !== 'rest' && <span className="text-gray-400">({tShift?.startTime}-{tShift?.endTime})</span>}</div>
            </div>
          </div>
          <div className="flex items-start gap-2 mb-3">
            <MessageSquare className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-gray-700">{request.reason}</p>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">申请时间：{format(new Date(request.createdAt), 'yyyy-MM-dd HH:mm')}</span>
            {request.status === 'pending' && (
              <div className="flex gap-2">
                <Button size="sm" variant="success" onClick={() => setApprovalModal({ open: true, request, action: 'approve' })}><Check className="w-4 h-4 mr-1" />批准</Button>
                <Button size="sm" variant="danger" onClick={() => { setApprovalModal({ open: true, request, action: 'reject' }); setRejectReason(''); }}><X className="w-4 h-4 mr-1" />拒绝</Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  const tabs = [
    { key: 'pending', label: '待审批', showBadge: true, count: pendingCount },
    { key: 'approved', label: '已通过', showBadge: false },
    { key: 'rejected', label: '已拒绝', showBadge: false },
    { key: 'my', label: '我发起的', showBadge: false }
  ]

  return (
    <div className="h-full p-6 animate-fade-in">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">调班审批</h1>
          <p className="text-sm text-gray-500 mt-1">管理员工调班申请，审批通过后自动同步排班</p>
        </div>
        <div className="flex gap-1 p-1 bg-gray-100 rounded-lg mb-6">
          {tabs.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-all ${activeTab === tab.key ? 'bg-white text-primary-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}>
              {tab.label}
              {tab.showBadge && tab.count > 0 && <span className="px-1.5 py-0.5 text-xs bg-danger text-white rounded-full min-w-5 text-center">{tab.count}</span>}
            </button>
          ))}
        </div>
        <div className="space-y-4">
          {filteredRequests.length > 0 ? filteredRequests.map(renderCard) : (
            <Card className="p-12 text-center"><p className="text-gray-500">暂无{tabs.find(t => t.key === activeTab)?.label}记录</p></Card>
          )}
        </div>
      </div>

      <button onClick={() => setCreateModalOpen(true)} className="fixed bottom-8 right-8 flex items-center gap-2 px-5 py-3 bg-primary-600 text-white rounded-full shadow-lg hover:bg-primary-700 hover:shadow-xl transition-all hover:-translate-y-0.5 z-40">
        <Plus className="w-5 h-5" />申请换班
      </button>

      <Modal
        open={approvalModal.open}
        onClose={() => setApprovalModal({ open: false, request: null, action: null })}
        title={approvalModal.action === 'approve' ? '批准调班' : '拒绝调班'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setApprovalModal({ open: false, request: null, action: null })}>取消</Button>
            <Button variant={approvalModal.action === 'approve' ? 'success' : 'danger'} onClick={handleConfirmApproval}>{approvalModal.action === 'approve' ? '确认批准' : '确认拒绝'}</Button>
          </>
        }
      >
        {approvalModal.request && (
          <div>
            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <p className="text-sm font-medium text-gray-700 mb-3">双方排班详情</p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-900 mb-1">{empMap[approvalModal.request.requesterId]?.name}</p>
                  <p className="text-sm text-gray-600">{format(new Date(approvalModal.request.requesterDate), 'MM月dd日', { locale: zhCN })} {shiftLabels[getShift(approvalModal.request.requesterId, approvalModal.request.requesterDate)?.shiftType || 'rest']}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 mb-1">{empMap[approvalModal.request.targetId]?.name}</p>
                  <p className="text-sm text-gray-600">{format(new Date(approvalModal.request.targetDate), 'MM月dd日', { locale: zhCN })} {shiftLabels[getShift(approvalModal.request.targetId, approvalModal.request.targetDate)?.shiftType || 'rest']}</p>
                </div>
              </div>
            </div>
            <p className="text-sm text-gray-600 mb-2">申请原因：{approvalModal.request.reason}</p>
            {approvalModal.action === 'reject' && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">拒绝原因</label>
                <Input value={rejectReason} onChange={setRejectReason} placeholder="请填写拒绝原因" icon={MessageSquare} />
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="申请换班"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateModalOpen(false)}>取消</Button>
            <Button variant="primary" onClick={handleCreateSwap}>提交申请</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">选择我的班次</label>
            <Select options={mySchedules as SelectOption[]} value={formData.myScheduleId} onChange={(v) => setFormData({ ...formData, myScheduleId: v })} placeholder="请选择我的班次" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">选择交换对象</label>
            <Select options={otherEmployees as SelectOption[]} value={formData.targetEmployeeId} onChange={(v) => setFormData({ ...formData, targetEmployeeId: v, targetScheduleId: '' })} placeholder="请选择交换对象" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">选择对方班次</label>
            <Select options={targetSchedules as SelectOption[]} value={formData.targetScheduleId} onChange={(v) => setFormData({ ...formData, targetScheduleId: v })} placeholder={formData.targetEmployeeId ? '请选择对方班次' : '请先选择交换对象'} disabled={!formData.targetEmployeeId} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">申请原因</label>
            <Input value={formData.reason} onChange={(v) => setFormData({ ...formData, reason: v })} placeholder="请填写申请原因" icon={MessageSquare} />
          </div>
        </div>
      </Modal>

      {notification && <Notification type={notification.type} message={notification.message} onClose={() => setNotification(null)} />}
    </div>
  )
}
