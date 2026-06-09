import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import SchedulePage from '@/pages/SchedulePage'
import EmployeesPage from '@/pages/EmployeesPage'
import SwapApprovalsPage from '@/pages/SwapApprovalsPage'
import AttendancePage from '@/pages/AttendancePage'
import StatisticsPage from '@/pages/StatisticsPage'
import ScheduleConflictsPage from '@/pages/ScheduleConflictsPage'
import PublishRecordsPage from '@/pages/PublishRecordsPage'
import './index.css'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<SchedulePage />} />
          <Route path="/employees" element={<EmployeesPage />} />
          <Route path="/swap-approvals" element={<SwapApprovalsPage />} />
          <Route path="/attendance" element={<AttendancePage />} />
          <Route path="/statistics" element={<StatisticsPage />} />
          <Route path="/conflicts" element={<ScheduleConflictsPage />} />
          <Route path="/publish-records" element={<PublishRecordsPage />} />
        </Route>
      </Routes>
    </Router>
  )
}
