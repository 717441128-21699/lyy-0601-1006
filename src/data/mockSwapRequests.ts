import type { SwapRequest } from '../types'

export const mockSwapRequests: SwapRequest[] = [
  {
    id: 'swap-1',
    requesterId: 'emp-2',
    targetId: 'emp-3',
    requesterDate: '2026-06-10',
    targetDate: '2026-06-11',
    reason: '家中有急事，需要请假一天，希望能和王强调班',
    status: 'pending',
    createdAt: '2026-06-08T09:30:00'
  },
  {
    id: 'swap-2',
    requesterId: 'emp-6',
    targetId: 'emp-7',
    requesterDate: '2026-06-09',
    targetDate: '2026-06-12',
    reason: '需要参加朋友婚礼，申请与孙磊调班',
    status: 'approved',
    createdAt: '2026-06-07T14:20:00'
  },
  {
    id: 'swap-3',
    requesterId: 'emp-10',
    targetId: 'emp-12',
    requesterDate: '2026-06-11',
    targetDate: '2026-06-10',
    reason: '孩子学校有活动，想和黄敏调班',
    status: 'rejected',
    createdAt: '2026-06-08T11:15:00'
  },
  {
    id: 'swap-4',
    requesterId: 'emp-3',
    targetId: 'emp-4',
    requesterDate: '2026-06-12',
    targetDate: '2026-06-09',
    reason: '需要去医院复查，申请与刘芳调班',
    status: 'pending',
    createdAt: '2026-06-09T08:45:00'
  },
  {
    id: 'swap-5',
    requesterId: 'emp-7',
    targetId: 'emp-5',
    requesterDate: '2026-06-13',
    targetDate: '2026-06-14',
    reason: '周末家人聚会，申请与店长陈明调班',
    status: 'approved',
    createdAt: '2026-06-06T16:00:00'
  }
]
