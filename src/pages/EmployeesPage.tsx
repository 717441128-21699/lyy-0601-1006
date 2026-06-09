import { useState, useMemo } from 'react'
import { Search, Plus, Edit, Trash2, Eye, User, Phone, Mail, Building, Briefcase, Calendar } from 'lucide-react'
import { Card } from '../components/ui/Card'
import { Table, TableHeader, TableBody, TableRow, TableCell, TableHead } from '../components/ui/Table'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { Select, SelectOption } from '../components/ui/Select'
import { useScheduleStore } from '../store/useScheduleStore'
import type { Employee } from '../types'

interface FormErrors {
  [key: string]: string
}

const statusOptions: SelectOption[] = [
  { value: '', label: '全部' },
  { value: 'active', label: '在职' },
  { value: 'inactive', label: '离职' },
  { value: 'leave', label: '休假' }
]

const contractTypeOptions: SelectOption[] = [
  { value: '全职', label: '全职' },
  { value: '兼职', label: '兼职' },
  { value: '实习', label: '实习' }
]

const statusBadgeMap: Record<string, { variant: 'success' | 'default' | 'warning'; label: string }> = {
  active: { variant: 'success', label: '在职' },
  inactive: { variant: 'default', label: '离职' },
  leave: { variant: 'warning', label: '休假' }
}

const emptyForm: Omit<Employee, 'id'> = {
  name: '',
  avatar: '',
  positionId: '',
  storeId: '',
  phone: '',
  email: '',
  idCard: '',
  hireDate: '',
  status: 'active',
  hourlyRate: 0,
  contractType: '全职',
  contractStartDate: '',
  contractEndDate: ''
}

export default function EmployeesPage() {
  const { employees, stores, positions, addEmployee, updateEmployee, deleteEmployee } = useScheduleStore()
  const [searchText, setSearchText] = useState('')
  const [storeFilter, setStoreFilter] = useState('')
  const [positionFilter, setPositionFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [formData, setFormData] = useState<Omit<Employee, 'id'>>(emptyForm)
  const [activeTab, setActiveTab] = useState<'basic' | 'position' | 'contract'>('basic')
  const [errors, setErrors] = useState<FormErrors>({})
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const pageSize = 10

  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      const matchSearch = !searchText || emp.name.includes(searchText) || emp.phone.includes(searchText)
      const matchStore = !storeFilter || emp.storeId === storeFilter
      const matchPosition = !positionFilter || emp.positionId === positionFilter
      const matchStatus = !statusFilter || emp.status === statusFilter
      return matchSearch && matchStore && matchPosition && matchStatus
    })
  }, [employees, searchText, storeFilter, positionFilter, statusFilter])

  const totalPages = Math.ceil(filteredEmployees.length / pageSize)
  const paginatedEmployees = filteredEmployees.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const storeOptions = stores.map(s => ({ value: s.id, label: s.name }))
  const positionOptions = positions.map(p => ({ value: p.id, label: p.name }))

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message })
    setTimeout(() => setNotification(null), 3000)
  }

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}
    if (!formData.name.trim()) newErrors.name = '请输入姓名'
    if (!formData.phone.trim()) newErrors.phone = '请输入手机号'
    if (!formData.email.trim()) newErrors.email = '请输入邮箱'
    if (!formData.idCard.trim()) newErrors.idCard = '请输入身份证号'
    if (!formData.storeId) newErrors.storeId = '请选择门店'
    if (!formData.positionId) newErrors.positionId = '请选择岗位'
    if (!formData.hireDate) newErrors.hireDate = '请选择入职日期'
    if (formData.hourlyRate <= 0) newErrors.hourlyRate = '请输入有效的薪资标准'
    if (!formData.contractStartDate) newErrors.contractStartDate = '请选择合同开始日期'
    if (!formData.contractEndDate) newErrors.contractEndDate = '请选择合同结束日期'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleAdd = () => {
    setFormData(emptyForm)
    setErrors({})
    setActiveTab('basic')
    setIsAddModalOpen(true)
  }

  const handleEdit = (employee: Employee) => {
    setSelectedEmployee(employee)
    setFormData({
      name: employee.name,
      avatar: employee.avatar || '',
      positionId: employee.positionId,
      storeId: employee.storeId,
      phone: employee.phone,
      email: employee.email,
      idCard: employee.idCard,
      hireDate: employee.hireDate,
      status: employee.status,
      hourlyRate: employee.hourlyRate,
      contractType: employee.contractType,
      contractStartDate: employee.contractStartDate,
      contractEndDate: employee.contractEndDate
    })
    setErrors({})
    setActiveTab('basic')
    setIsEditModalOpen(true)
  }

  const handleDeleteClick = (employee: Employee) => {
    setSelectedEmployee(employee)
    setIsDeleteModalOpen(true)
  }

  const handleSaveAdd = () => {
    if (!validateForm()) return
    try {
      addEmployee(formData)
      setIsAddModalOpen(false)
      showNotification('success', '员工添加成功')
    } catch (error) {
      showNotification('error', '添加失败，请重试')
    }
  }

  const handleSaveEdit = () => {
    if (!validateForm() || !selectedEmployee) return
    try {
      updateEmployee(selectedEmployee.id, formData)
      setIsEditModalOpen(false)
      showNotification('success', '员工信息更新成功')
    } catch (error) {
      showNotification('error', '更新失败，请重试')
    }
  }

  const handleDelete = () => {
    if (!selectedEmployee) return
    try {
      deleteEmployee(selectedEmployee.id)
      setIsDeleteModalOpen(false)
      showNotification('success', '员工删除成功')
      if (paginatedEmployees.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1)
      }
    } catch (error) {
      showNotification('error', '删除失败，请重试')
    }
  }

  const getStoreName = (storeId: string) => stores.find(s => s.id === storeId)?.name || '-'
  const getPositionName = (positionId: string) => positions.find(p => p.id === positionId)?.name || '-'

  const renderFormTab = () => {
    switch (activeTab) {
      case 'basic':
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">姓名</label>
              <Input icon={User} value={formData.name} onChange={v => setFormData({ ...formData, name: v })} error={errors.name} placeholder="请输入姓名" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">头像URL</label>
              <Input value={formData.avatar} onChange={v => setFormData({ ...formData, avatar: v })} placeholder="请输入头像URL（可选）" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">手机号</label>
              <Input icon={Phone} value={formData.phone} onChange={v => setFormData({ ...formData, phone: v })} error={errors.phone} placeholder="请输入手机号" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">邮箱</label>
              <Input icon={Mail} value={formData.email} onChange={v => setFormData({ ...formData, email: v })} error={errors.email} placeholder="请输入邮箱" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">身份证号</label>
              <Input value={formData.idCard} onChange={v => setFormData({ ...formData, idCard: v })} error={errors.idCard} placeholder="请输入身份证号" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">入职日期</label>
              <Input type="date" icon={Calendar} value={formData.hireDate} onChange={v => setFormData({ ...formData, hireDate: v })} error={errors.hireDate} />
            </div>
          </div>
        )
      case 'position':
        return (
          <div className="space-y-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                <Building className="h-4 w-4 text-gray-400" />
                门店
              </label>
              <Select options={storeOptions} value={formData.storeId} onChange={v => setFormData({ ...formData, storeId: v })} placeholder="请选择门店" />
              {errors.storeId && <p className="text-xs text-red-500 mt-1">{errors.storeId}</p>}
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                <Briefcase className="h-4 w-4 text-gray-400" />
                岗位
              </label>
              <Select options={positionOptions} value={formData.positionId} onChange={v => setFormData({ ...formData, positionId: v })} placeholder="请选择岗位" />
              {errors.positionId && <p className="text-xs text-red-500 mt-1">{errors.positionId}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">薪资标准（时薪）</label>
              <Input type="number" value={formData.hourlyRate} onChange={v => setFormData({ ...formData, hourlyRate: Number(v) })} error={errors.hourlyRate} placeholder="请输入时薪" />
            </div>
          </div>
        )
      case 'contract':
        return (
          <div className="space-y-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-1.5">
                <Briefcase className="h-4 w-4 text-gray-400" />
                合同类型
              </label>
              <Select options={contractTypeOptions} value={formData.contractType} onChange={v => setFormData({ ...formData, contractType: v })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">合同开始日期</label>
              <Input type="date" icon={Calendar} value={formData.contractStartDate} onChange={v => setFormData({ ...formData, contractStartDate: v })} error={errors.contractStartDate} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">合同结束日期</label>
              <Input type="date" icon={Calendar} value={formData.contractEndDate} onChange={v => setFormData({ ...formData, contractEndDate: v })} error={errors.contractEndDate} />
            </div>
          </div>
        )
    }
  }

  return (
    <div className="animate-fade-in p-6">
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fadeIn 0.4s ease-out; }
      `}</style>

      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg ${notification.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'} text-white`}>
          {notification.message}
        </div>
      )}

      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <Input className="w-64" placeholder="搜索姓名或电话" icon={Search} value={searchText} onChange={setSearchText} />
          <Select className="w-40" options={storeOptions} value={storeFilter} onChange={setStoreFilter} placeholder="全部门店" />
          <Select className="w-40" options={positionOptions} value={positionFilter} onChange={setPositionFilter} placeholder="全部岗位" />
          <Select className="w-32" options={statusOptions} value={statusFilter} onChange={setStatusFilter} />
          <Button onClick={handleAdd} className="ml-auto">
            <Plus className="h-4 w-4 mr-2" />
            新增员工
          </Button>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12">头像</TableHead>
              <TableHead>姓名</TableHead>
              <TableHead>岗位</TableHead>
              <TableHead>门店</TableHead>
              <TableHead>手机号</TableHead>
              <TableHead>邮箱</TableHead>
              <TableHead>入职日期</TableHead>
              <TableHead>状态</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedEmployees.map(emp => (
              <TableRow key={emp.id}>
                <TableCell>
                  {emp.avatar ? (
                    <img src={emp.avatar} alt={emp.name} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                      <User className="h-4 w-4 text-gray-500" />
                    </div>
                  )}
                </TableCell>
                <TableCell className="font-medium">{emp.name}</TableCell>
                <TableCell>{getPositionName(emp.positionId)}</TableCell>
                <TableCell>{getStoreName(emp.storeId)}</TableCell>
                <TableCell>{emp.phone}</TableCell>
                <TableCell>{emp.email}</TableCell>
                <TableCell>{emp.hireDate}</TableCell>
                <TableCell>
                  <Badge variant={statusBadgeMap[emp.status].variant}>
                    {statusBadgeMap[emp.status].label}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(emp)} className="mr-1">
                    <Eye className="h-4 w-4 mr-1" />
                    编辑
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDeleteClick(emp)}>
                    <Trash2 className="h-4 w-4 mr-1" />
                    删除
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {filteredEmployees.length === 0 && (
          <div className="text-center py-12 text-gray-500">暂无员工数据</div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <Button variant="secondary" size="sm" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
              上一页
            </Button>
            <span className="text-sm text-gray-600">第 {currentPage} / {totalPages} 页</span>
            <Button variant="secondary" size="sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
              下一页
            </Button>
          </div>
        )}
      </Card>

      <Modal open={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="新增员工" footer={
        <>
          <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>取消</Button>
          <Button onClick={handleSaveAdd}>保存</Button>
        </>
      }>
        <div className="flex gap-2 mb-6 border-b">
          {(['basic', 'position', 'contract'] as const).map(tab => (
            <button key={tab} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab(tab)}>
              {tab === 'basic' ? '基本信息' : tab === 'position' ? '岗位信息' : '合同信息'}
            </button>
          ))}
        </div>
        {renderFormTab()}
      </Modal>

      <Modal open={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="编辑员工" footer={
        <>
          <Button variant="secondary" onClick={() => setIsEditModalOpen(false)}>取消</Button>
          <Button onClick={handleSaveEdit}>保存</Button>
        </>
      }>
        <div className="flex gap-2 mb-6 border-b">
          {(['basic', 'position', 'contract'] as const).map(tab => (
            <button key={tab} className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${activeTab === tab ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`} onClick={() => setActiveTab(tab)}>
              {tab === 'basic' ? '基本信息' : tab === 'position' ? '岗位信息' : '合同信息'}
            </button>
          ))}
        </div>
        {renderFormTab()}
      </Modal>

      <Modal open={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="确认删除" footer={
        <>
          <Button variant="secondary" onClick={() => setIsDeleteModalOpen(false)}>取消</Button>
          <Button variant="danger" onClick={handleDelete}>确认删除</Button>
        </>
      }>
        <p className="text-gray-600">确定要删除员工 <span className="font-semibold">{selectedEmployee?.name}</span> 吗？此操作不可撤销。</p>
      </Modal>
    </div>
  )
}
