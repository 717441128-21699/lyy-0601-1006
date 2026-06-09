import { NavLink } from 'react-router-dom'
import { Calendar, Users, ArrowLeftRight, Clock, BarChart3, AlertTriangle, Bell } from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  path: string
  label: string
  icon: React.ElementType
}

const navItems: NavItem[] = [
  { path: '/', label: '排班日历', icon: Calendar },
  { path: '/employees', label: '员工档案', icon: Users },
  { path: '/swap-approvals', label: '调班审批', icon: ArrowLeftRight },
  { path: '/attendance', label: '考勤对照', icon: Clock },
  { path: '/conflicts', label: '冲突检查', icon: AlertTriangle },
  { path: '/publish-records', label: '发布记录', icon: Bell },
  { path: '/statistics', label: '排班统计', icon: BarChart3 },
]

export default function Sidebar() {
  return (
    <aside className="hidden md:flex flex-col w-[240px] bg-primary-800 text-white h-screen fixed left-0 top-0">
      <div className="p-6 border-b border-primary-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent-400 flex items-center justify-center">
            <Calendar className="w-6 h-6 text-white" />
          </div>
          <span className="text-lg font-bold">智能排班系统</span>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200',
                'hover:bg-primary-700 hover:translate-x-1',
                isActive ? 'bg-accent-400 text-white shadow-lg' : 'text-gray-300'
              )
            }
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-primary-700">
        <div className="flex items-center gap-3 p-3 rounded-lg bg-primary-700/50">
          <img
            src="https://api.dicebear.com/7.x/adventurer/svg?seed=manager"
            alt="店长头像"
            className="w-10 h-10 rounded-full object-cover ring-2 ring-accent-400"
          />
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">张店长</p>
            <p className="text-xs text-gray-400 truncate">朝阳店</p>
          </div>
        </div>
      </div>
    </aside>
  )
}
