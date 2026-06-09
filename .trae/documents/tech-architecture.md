## 1. 架构设计

本系统采用纯前端架构，使用 Mock 数据模拟后端服务，所有状态管理通过 React Context + localStorage 实现持久化。

```mermaid
graph TD
    subgraph "前端应用"
        A["UI 层 (React 组件)"] --> B["状态管理层 (Context + Hooks)"]
        B --> C["数据持久层 (localStorage)"]
        A --> D["路由层 (React Router)"]
    end
    
    subgraph "外部依赖"
        E["TailwindCSS (样式)"]
        F["Lucide React (图标)"]
        G["@dnd-kit (拖拽)"]
        H["Recharts (图表)"]
    end
    
    subgraph "模拟数据"
        I["Mock 数据 (员工/排班/考勤)"]
    end
    
    B --> E
    B --> F
    A --> G
    A --> H
    C --> I
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript@5
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3 + PostCSS
- **路由管理**：react-router-dom@6
- **状态管理**：React Context + useReducer + localStorage 持久化
- **拖拽功能**：@dnd-kit/core + @dnd-kit/sortable
- **图表库**：Recharts@2
- **图标库**：lucide-react@0.344
- **日期处理**：date-fns@3
- **UI 组件**：自定义组件，不引入第三方 UI 库

## 3. 路由定义

| 路由路径 | 页面名称 | 说明 |
|----------|----------|------|
| / | 排班日历 | 默认首页，拖拽排班主界面 |
| /schedule | 排班日历 | 排班日历页面 |
| /employees | 员工档案 | 员工信息管理 |
| /swap-approvals | 调班审批 | 换班申请审批 |
| /attendance | 考勤对照 | 打卡数据与排班对比 |
| /statistics | 排班统计 | 工时和成本统计 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    STORE ||--o{ EMPLOYEE : "拥有"
    POSITION ||--o{ EMPLOYEE : "任职"
    EMPLOYEE ||--o{ SCHEDULE : "被排班"
    EMPLOYEE ||--o{ ATTENDANCE : "产生"
    EMPLOYEE ||--o{ SWAP_REQUEST : "发起/接收"
    SCHEDULE ||--o| ATTENDANCE : "对应"
    HOLIDAY ||--o{ SCHEDULE : "影响"
    
    STORE {
        string id PK
        string name
        string address
        string phone
    }
    
    POSITION {
        string id PK
        string name
        number hourlyRate
        string color
    }
    
    EMPLOYEE {
        string id PK
        string name
        string avatar
        string positionId FK
        string storeId FK
        string phone
        string email
        date hireDate
        number hourlyRate
        string status
    }
    
    SCHEDULE {
        string id PK
        string employeeId FK
        string storeId FK
        date date
        string shiftType
        time startTime
        time endTime
        number hours
        string status
    }
    
    ATTENDANCE {
        string id PK
        string employeeId FK
        date date
        time checkIn
        time checkOut
        string status
        number actualHours
        string scheduleId FK
    }
    
    SWAP_REQUEST {
        string id PK
        string requesterId FK
        string targetId FK
        date requesterDate
        date targetDate
        string reason
        string status
        date createdAt
    }
    
    HOLIDAY {
        string id PK
        date date
        string name
        string type
        number payMultiplier
    }
```

### 4.2 TypeScript 类型定义

```typescript
// 门店
interface Store {
  id: string;
  name: string;
  address: string;
  phone: string;
}

// 岗位
interface Position {
  id: string;
  name: string;
  hourlyRate: number;
  color: string;
}

// 员工
interface Employee {
  id: string;
  name: string;
  avatar: string;
  positionId: string;
  storeId: string;
  phone: string;
  email: string;
  hireDate: string;
  hourlyRate: number;
  status: 'active' | 'inactive' | 'leave';
}

// 排班
interface Schedule {
  id: string;
  employeeId: string;
  storeId: string;
  date: string;
  shiftType: 'morning' | 'evening' | 'rest';
  startTime: string;
  endTime: string;
  hours: number;
  status: 'draft' | 'published';
}

// 考勤
interface Attendance {
  id: string;
  employeeId: string;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  status: 'normal' | 'late' | 'early' | 'absent' | 'overtime';
  actualHours: number;
  scheduleId: string | null;
}

// 调班申请
interface SwapRequest {
  id: string;
  requesterId: string;
  targetId: string;
  requesterDate: string;
  targetDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

// 节假日
interface Holiday {
  id: string;
  date: string;
  name: string;
  type: 'rest' | 'legal';
  payMultiplier: number;
}

// 应用状态
interface AppState {
  stores: Store[];
  positions: Position[];
  employees: Employee[];
  schedules: Schedule[];
  attendances: Attendance[];
  swapRequests: SwapRequest[];
  holidays: Holiday[];
  currentStoreId: string | null;
  currentWeekStart: string;
}
```

## 5. 项目结构

```
src/
├── assets/                 # 静态资源
│   └── styles/            # 全局样式
│       └── index.css
├── components/            # 公共组件
│   ├── layout/           # 布局组件
│   │   ├── Sidebar.tsx
│   │   ├── Header.tsx
│   │   └── Layout.tsx
│   ├── ui/               # 基础 UI 组件
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Modal.tsx
│   │   ├── Select.tsx
│   │   └── Input.tsx
│   └── schedule/         # 排班相关组件
│       ├── EmployeeCard.tsx
│       ├── ScheduleCell.tsx
│       └── WeeklyCalendar.tsx
├── contexts/              # 状态管理
│   └── AppContext.tsx
├── data/                  # Mock 数据
│   ├── mockStores.ts
│   ├── mockPositions.ts
│   ├── mockEmployees.ts
│   ├── mockSchedules.ts
│   ├── mockAttendances.ts
│   ├── mockHolidays.ts
│   └── mockSwapRequests.ts
├── hooks/                 # 自定义 Hooks
│   ├── useSchedule.ts
│   ├── useAttendance.ts
│   └── useDragDrop.ts
├── pages/                 # 页面组件
│   ├── SchedulePage.tsx
│   ├── EmployeesPage.tsx
│   ├── SwapApprovalsPage.tsx
│   ├── AttendancePage.tsx
│   └── StatisticsPage.tsx
├── types/                 # 类型定义
│   └── index.ts
├── utils/                 # 工具函数
│   ├── dateUtils.ts
│   ├── scheduleUtils.ts
│   └── storage.ts
├── App.tsx
├── main.tsx
└── vite-env.d.ts
```

## 6. 关键技术实现

### 6.1 拖拽排班实现
- 使用 @dnd-kit 实现员工卡片的可拖拽
- 日历单元格作为放置区域，接受拖拽
- 拖拽过程中实时高亮目标区域
- 放置后校验工时规则，超限则提示

### 6.2 工时计算与校验
- 按员工维度统计每周工时
- 排班时实时计算累计工时
- 超过 40 小时显示红色警告
- 节假日自动计算加班工资倍数

### 6.3 数据持久化
- 使用 localStorage 存储所有业务数据
- Context 初始化时从 localStorage 加载
- 数据变更时自动同步到 localStorage
- 提供数据重置功能

### 6.4 响应式布局
- 使用 TailwindCSS 的响应式断点
- 侧边栏在小屏幕自动隐藏，支持汉堡菜单展开
- 表格在移动端转为卡片列表展示
