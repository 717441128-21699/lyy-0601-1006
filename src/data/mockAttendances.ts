import type { Attendance } from '../types'

export const mockAttendances: Attendance[] = [
  {
    id: 'att-1',
    employeeId: 'emp-1',
    date: '2026-06-01',
    checkIn: '07:55',
    checkOut: '16:05',
    status: 'normal',
    actualHours: 8.2,
    scheduleId: 'schedule-old-1'
  },
  {
    id: 'att-2',
    employeeId: 'emp-1',
    date: '2026-06-02',
    checkIn: '08:15',
    checkOut: '16:00',
    status: 'late',
    actualHours: 7.75,
    scheduleId: 'schedule-old-2'
  },
  {
    id: 'att-3',
    employeeId: 'emp-1',
    date: '2026-06-03',
    checkIn: '07:58',
    checkOut: '18:30',
    status: 'overtime',
    actualHours: 10.5,
    scheduleId: 'schedule-old-3'
  },
  {
    id: 'att-4',
    employeeId: 'emp-1',
    date: '2026-06-04',
    checkIn: '07:52',
    checkOut: '16:02',
    status: 'normal',
    actualHours: 8.2,
    scheduleId: 'schedule-old-4'
  },
  {
    id: 'att-5',
    employeeId: 'emp-1',
    date: '2026-06-05',
    checkIn: '08:00',
    checkOut: '15:30',
    status: 'early',
    actualHours: 7.5,
    scheduleId: 'schedule-old-5'
  },
  {
    id: 'att-6',
    employeeId: 'emp-2',
    date: '2026-06-01',
    checkIn: '07:55',
    checkOut: '16:00',
    status: 'normal',
    actualHours: 8.1,
    scheduleId: 'schedule-old-6'
  },
  {
    id: 'att-7',
    employeeId: 'emp-2',
    date: '2026-06-02',
    checkIn: '13:55',
    checkOut: '22:05',
    status: 'normal',
    actualHours: 8.2,
    scheduleId: 'schedule-old-7'
  },
  {
    id: 'att-8',
    employeeId: 'emp-2',
    date: '2026-06-03',
    checkIn: '00:00',
    checkOut: '00:00',
    status: 'absent',
    actualHours: 0,
    scheduleId: 'schedule-old-8'
  },
  {
    id: 'att-9',
    employeeId: 'emp-2',
    date: '2026-06-04',
    checkIn: '07:50',
    checkOut: '16:10',
    status: 'normal',
    actualHours: 8.3,
    scheduleId: 'schedule-old-9'
  },
  {
    id: 'att-10',
    employeeId: 'emp-2',
    date: '2026-06-05',
    checkIn: '14:05',
    checkOut: '22:00',
    status: 'late',
    actualHours: 7.9,
    scheduleId: 'schedule-old-10'
  },
  {
    id: 'att-11',
    employeeId: 'emp-3',
    date: '2026-06-01',
    checkIn: '13:50',
    checkOut: '22:00',
    status: 'normal',
    actualHours: 8.2,
    scheduleId: 'schedule-old-11'
  },
  {
    id: 'att-12',
    employeeId: 'emp-3',
    date: '2026-06-02',
    checkIn: '07:58',
    checkOut: '16:05',
    status: 'normal',
    actualHours: 8.1,
    scheduleId: 'schedule-old-12'
  },
  {
    id: 'att-13',
    employeeId: 'emp-3',
    date: '2026-06-03',
    checkIn: '14:10',
    checkOut: '21:50',
    status: 'late',
    actualHours: 7.7,
    scheduleId: 'schedule-old-13'
  },
  {
    id: 'att-14',
    employeeId: 'emp-3',
    date: '2026-06-05',
    checkIn: '07:55',
    checkOut: '16:00',
    status: 'normal',
    actualHours: 8.1,
    scheduleId: 'schedule-old-14'
  },
  {
    id: 'att-15',
    employeeId: 'emp-3',
    date: '2026-06-06',
    checkIn: '08:02',
    checkOut: '19:00',
    status: 'overtime',
    actualHours: 11,
    scheduleId: 'schedule-old-15'
  },
  {
    id: 'att-16',
    employeeId: 'emp-4',
    date: '2026-06-01',
    checkIn: '13:55',
    checkOut: '22:05',
    status: 'normal',
    actualHours: 8.2,
    scheduleId: 'schedule-old-16'
  },
  {
    id: 'att-17',
    employeeId: 'emp-4',
    date: '2026-06-02',
    checkIn: '14:00',
    checkOut: '22:15',
    status: 'overtime',
    actualHours: 8.25,
    scheduleId: 'schedule-old-17'
  },
  {
    id: 'att-18',
    employeeId: 'emp-4',
    date: '2026-06-04',
    checkIn: '13:58',
    checkOut: '21:45',
    status: 'early',
    actualHours: 7.8,
    scheduleId: 'schedule-old-18'
  },
  {
    id: 'att-19',
    employeeId: 'emp-4',
    date: '2026-06-05',
    checkIn: '14:02',
    checkOut: '22:00',
    status: 'late',
    actualHours: 7.95,
    scheduleId: 'schedule-old-19'
  },
  {
    id: 'att-20',
    employeeId: 'emp-5',
    date: '2026-06-01',
    checkIn: '07:50',
    checkOut: '16:10',
    status: 'normal',
    actualHours: 8.3,
    scheduleId: 'schedule-old-20'
  },
  {
    id: 'att-21',
    employeeId: 'emp-5',
    date: '2026-06-02',
    checkIn: '08:05',
    checkOut: '16:00',
    status: 'late',
    actualHours: 7.9,
    scheduleId: 'schedule-old-21'
  },
  {
    id: 'att-22',
    employeeId: 'emp-5',
    date: '2026-06-04',
    checkIn: '07:55',
    checkOut: '16:05',
    status: 'normal',
    actualHours: 8.2,
    scheduleId: 'schedule-old-22'
  },
  {
    id: 'att-23',
    employeeId: 'emp-5',
    date: '2026-06-05',
    checkIn: '07:58',
    checkOut: '18:00',
    status: 'overtime',
    actualHours: 10,
    scheduleId: 'schedule-old-23'
  },
  {
    id: 'att-24',
    employeeId: 'emp-6',
    date: '2026-06-01',
    checkIn: '13:55',
    checkOut: '22:00',
    status: 'normal',
    actualHours: 8.1,
    scheduleId: 'schedule-old-24'
  },
  {
    id: 'att-25',
    employeeId: 'emp-6',
    date: '2026-06-02',
    checkIn: '07:52',
    checkOut: '16:08',
    status: 'normal',
    actualHours: 8.3,
    scheduleId: 'schedule-old-25'
  },
  {
    id: 'att-26',
    employeeId: 'emp-6',
    date: '2026-06-03',
    checkIn: '14:15',
    checkOut: '22:00',
    status: 'late',
    actualHours: 7.75,
    scheduleId: 'schedule-old-26'
  },
  {
    id: 'att-27',
    employeeId: 'emp-6',
    date: '2026-06-04',
    checkIn: '07:58',
    checkOut: '15:50',
    status: 'early',
    actualHours: 7.9,
    scheduleId: 'schedule-old-27'
  },
  {
    id: 'att-28',
    employeeId: 'emp-6',
    date: '2026-06-06',
    checkIn: '08:00',
    checkOut: '22:00',
    status: 'overtime',
    actualHours: 14,
    scheduleId: 'schedule-old-28'
  },
  {
    id: 'att-29',
    employeeId: 'emp-7',
    date: '2026-06-01',
    checkIn: '07:55',
    checkOut: '16:02',
    status: 'normal',
    actualHours: 8.1,
    scheduleId: 'schedule-old-29'
  },
  {
    id: 'att-30',
    employeeId: 'emp-7',
    date: '2026-06-02',
    checkIn: '13:58',
    checkOut: '22:05',
    status: 'normal',
    actualHours: 8.1,
    scheduleId: 'schedule-old-30'
  },
  {
    id: 'att-31',
    employeeId: 'emp-7',
    date: '2026-06-03',
    checkIn: '07:52',
    checkOut: '16:10',
    status: 'normal',
    actualHours: 8.3,
    scheduleId: 'schedule-old-31'
  },
  {
    id: 'att-32',
    employeeId: 'emp-7',
    date: '2026-06-04',
    checkIn: '00:00',
    checkOut: '00:00',
    status: 'absent',
    actualHours: 0,
    scheduleId: 'schedule-old-32'
  },
  {
    id: 'att-33',
    employeeId: 'emp-7',
    date: '2026-06-05',
    checkIn: '07:58',
    checkOut: '16:00',
    status: 'normal',
    actualHours: 8,
    scheduleId: 'schedule-old-33'
  },
  {
    id: 'att-34',
    employeeId: 'emp-9',
    date: '2026-06-01',
    checkIn: '13:50',
    checkOut: '22:10',
    status: 'normal',
    actualHours: 8.3,
    scheduleId: 'schedule-old-34'
  },
  {
    id: 'att-35',
    employeeId: 'emp-9',
    date: '2026-06-02',
    checkIn: '07:55',
    checkOut: '16:05',
    status: 'normal',
    actualHours: 8.2,
    scheduleId: 'schedule-old-35'
  },
  {
    id: 'att-36',
    employeeId: 'emp-9',
    date: '2026-06-03',
    checkIn: '07:58',
    checkOut: '16:00',
    status: 'normal',
    actualHours: 8,
    scheduleId: 'schedule-old-36'
  },
  {
    id: 'att-37',
    employeeId: 'emp-9',
    date: '2026-06-05',
    checkIn: '08:10',
    checkOut: '16:00',
    status: 'late',
    actualHours: 7.8,
    scheduleId: 'schedule-old-37'
  },
  {
    id: 'att-38',
    employeeId: 'emp-9',
    date: '2026-06-06',
    checkIn: '07:55',
    checkOut: '16:05',
    status: 'normal',
    actualHours: 8.2,
    scheduleId: 'schedule-old-38'
  },
  {
    id: 'att-39',
    employeeId: 'emp-10',
    date: '2026-06-01',
    checkIn: '07:52',
    checkOut: '16:08',
    status: 'normal',
    actualHours: 8.3,
    scheduleId: 'schedule-old-39'
  },
  {
    id: 'att-40',
    employeeId: 'emp-10',
    date: '2026-06-02',
    checkIn: '14:05',
    checkOut: '22:00',
    status: 'late',
    actualHours: 7.9,
    scheduleId: 'schedule-old-40'
  },
  {
    id: 'att-41',
    employeeId: 'emp-10',
    date: '2026-06-03',
    checkIn: '07:55',
    checkOut: '16:02',
    status: 'normal',
    actualHours: 8.1,
    scheduleId: 'schedule-old-41'
  },
  {
    id: 'att-42',
    employeeId: 'emp-10',
    date: '2026-06-04',
    checkIn: '13:58',
    checkOut: '22:15',
    status: 'overtime',
    actualHours: 8.3,
    scheduleId: 'schedule-old-42'
  },
  {
    id: 'att-43',
    employeeId: 'emp-10',
    date: '2026-06-05',
    checkIn: '13:52',
    checkOut: '21:45',
    status: 'early',
    actualHours: 7.9,
    scheduleId: 'schedule-old-43'
  },
  {
    id: 'att-44',
    employeeId: 'emp-12',
    date: '2026-06-01',
    checkIn: '07:55',
    checkOut: '16:00',
    status: 'normal',
    actualHours: 8.1,
    scheduleId: 'schedule-old-44'
  },
  {
    id: 'att-45',
    employeeId: 'emp-12',
    date: '2026-06-02',
    checkIn: '07:58',
    checkOut: '16:05',
    status: 'normal',
    actualHours: 8.1,
    scheduleId: 'schedule-old-45'
  },
  {
    id: 'att-46',
    employeeId: 'emp-12',
    date: '2026-06-03',
    checkIn: '14:12',
    checkOut: '22:00',
    status: 'late',
    actualHours: 7.8,
    scheduleId: 'schedule-old-46'
  },
  {
    id: 'att-47',
    employeeId: 'emp-12',
    date: '2026-06-04',
    checkIn: '07:52',
    checkOut: '16:10',
    status: 'normal',
    actualHours: 8.3,
    scheduleId: 'schedule-old-47'
  },
  {
    id: 'att-48',
    employeeId: 'emp-12',
    date: '2026-06-06',
    checkIn: '13:55',
    checkOut: '22:10',
    status: 'overtime',
    actualHours: 8.25,
    scheduleId: 'schedule-old-48'
  }
]
