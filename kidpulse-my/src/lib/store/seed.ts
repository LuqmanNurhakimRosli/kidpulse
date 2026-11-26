import { syncOvertimeCharge } from '@/lib/domain/billing'
import { formatMonth, toDateKey } from '@/lib/domain/time'
import type {
  Achievement, AchievementCategory, Announcement, AppState, AttendanceRecord, AttendanceStatus, Child, Invoice,
  InvoiceStatus, Registration,
} from '@/lib/domain/types'
import { calculateOvertime } from '@/lib/domain/overtime'

// Every name, number and detail below is fictional.
type Row = [id: string, name: string, room: string, today: AttendanceStatus, allergy?: string, careNote?: string]

const ROWS: Row[] = [
  ['c01', 'Aiman', 'bluebirds', 'checked_in', undefined, 'Naps after lunch.'],
  ['c02', 'Sofia', 'bluebirds', 'scheduled', 'Peanuts', 'Carries an antihistamine in the front pocket of her bag.'],
  ['c03', 'Adam', 'bluebirds', 'absent'],
  ['c04', 'Hana', 'bluebirds', 'checked_out', undefined, 'Collected early on Thursdays.'],
  ['c05', 'Rayyan', 'bluebirds', 'checked_in', 'Dairy', 'Drinks soy milk only.'],
  ['c06', 'Mia', 'bluebirds', 'checked_in', 'Eggs'],
  ['c07', 'Danish', 'bluebirds', 'checked_in'],
  ['c08', 'Aisyah', 'bluebirds', 'checked_in', undefined, 'Wears glasses for story time.'],
  ['c09', 'Irfan', 'bluebirds', 'checked_in'],
  ['c10', 'Nur Iman', 'bluebirds', 'checked_in'],
  ['c11', 'Arjun', 'bluebirds', 'scheduled'],
  ['c12', 'Mei Lin', 'bluebirds', 'scheduled'],
  ['c13', 'Harith', 'sunflowers', 'checked_in'],
  ['c14', 'Zara', 'sunflowers', 'checked_in'],
  ['c15', 'Umar', 'sunflowers', 'checked_in'],
  ['c16', 'Priya', 'sunflowers', 'checked_in'],
  ['c17', 'Jun Wei', 'sunflowers', 'checked_in'],
  ['c18', 'Qaisara', 'sunflowers', 'scheduled'],
  ['c19', 'Hafiz', 'sunflowers', 'scheduled'],
  ['c20', 'Alya', 'sunflowers', 'absent'],
]

const DEMO_PARENT_CHILDREN = ['c02', 'c01']

const children: Child[] = ROWS.map(([id, name, classroomId, , allergy, careNote], i) => ({
  id,
  name,
  classroomId,
  allergies: allergy ? [allergy] : [],
  careNotes: careNote ?? 'No special instructions.',
  // The demo parent, Puan Farah, has two children: Sofia and Aiman.
  guardianName: DEMO_PARENT_CHILDREN.includes(id) ? 'Puan Farah' : `${name}'s parent`,
  guardianPhone: `012-000 00${DEMO_PARENT_CHILDREN.includes(id) ? '02' : String(i + 1).padStart(2, '0')}`,
}))

const centre = { name: 'Taska Pelangi Ceria', closingTime: '18:00', graceMinutes: 15, blockMinutes: 15, ratePerBlockSen: 500 }

const record = (childId: string, date: string, over: Partial<AttendanceRecord>): AttendanceRecord => ({
  childId, date, checkInAt: null, checkOutAt: null, absent: false, overtimeMinutes: 0, overtimeFeeSen: 0, ...over,
})

/** Sample attendance for the day of `now`; no time is ever later than `now`. */
function todaysRecords(now: Date): AttendanceRecord[] {
  const date = toDateKey(now)
  const clamp = (hours: number, minutes: number) => {
    const t = new Date(now)
    t.setHours(hours, minutes, 0, 0)
    return (t > now ? now : t).toISOString()
  }
  return ROWS.flatMap(([id, , , status], i) => {
    if (status === 'scheduled') return []
    if (status === 'absent') return [record(id, date, { absent: true })]
    const checkInAt = clamp(7, 30 + i * 2)
    const checkOutAt = status === 'checked_out' ? clamp(12, 0) : null
    return [record(id, date, { checkInAt, checkOutAt })]
  })
}

/** Late pick-ups in the sample history: child, days ago, minutes after 6:00 PM. */
const LATE: [string, number, number][] = [['c02', 2, 40], ['c07', 1, 20]]

const daysBefore = (now: Date, daysAgo: number, hours: number, minutes = 0) =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hours, minutes)

function pastRecords(now: Date, daysAgo: number): AttendanceRecord[] {
  const arrived = daysBefore(now, daysAgo, 8)
  return children.map((c) => {
    const late = LATE.find(([id, ago]) => id === c.id && ago === daysAgo)
    const left = late ? daysBefore(now, daysAgo, 18, late[2]) : daysBefore(now, daysAgo, 17, 30)
    const { lateMinutes, feeSen } = calculateOvertime(left, centre)
    return record(c.id, toDateKey(arrived), {
      checkInAt: arrived.toISOString(), checkOutAt: left.toISOString(),
      overtimeMinutes: lateMinutes, overtimeFeeSen: feeSen,
    })
  })
}

function monthlyFees(now: Date): Invoice[] {
  const issued = new Date(now.getFullYear(), now.getMonth(), 1, 10)
  const paidAt = (issued > now ? now : issued).toISOString()
  const unsettled: Record<string, InvoiceStatus> = { c02: 'unpaid', c03: 'unpaid', c05: 'failed', c06: 'pending' }
  return children.map((c) => {
    const status = unsettled[c.id] ?? 'paid'
    return {
      id: `inv-fee-${c.id}`,
      childId: c.id,
      category: 'monthly_fee',
      month: toDateKey(issued).slice(0, 7),
      issuedOn: toDateKey(issued),
      lines: [{ date: toDateKey(issued), description: `Full day care, ${formatMonth(issued)}`, amountSen: 45000 }],
      status,
      method: status === 'unpaid' ? null : 'fpx',
      paidAt: status === 'paid' ? paidAt : null,
    }
  })
}

function sampleRegistrations(now: Date): Registration[] {
  const base = {
    status: 'pending' as const, classroomId: 'sunflowers', fromDemoParent: false, reviewNote: '', reviewedAt: null, childId: null,
  }
  return [
    {
      ...base, id: 'reg-sample-1', submittedAt: daysBefore(now, 1, 9, 15).toISOString(), documentId: 'sample-b',
      details: { childName: 'Nadia Zulaikha', mykid: '220608-00-0002', dateOfBirth: '2022-06-08', guardianName: 'Encik Hakim' },
      guardianPhone: '012-000 0031', carePackage: 'full_day', allergies: '',
    },
    {
      ...base, id: 'reg-sample-2', submittedAt: daysBefore(now, 2, 16, 40).toISOString(), documentId: 'sample-c',
      details: { childName: 'Ethan Chua', mykid: '210114-00-0003', dateOfBirth: '2021-01-14', guardianName: 'Chua Li Ting' },
      guardianPhone: '012-000 0032', carePackage: 'half_day', allergies: 'Shellfish', classroomId: 'bluebirds',
    },
  ]
}

function sampleAchievements(now: Date): Achievement[] {
  const rows: [string, string, AchievementCategory, string, number][] = [
    ['c02', 'Counted to twenty', 'academic', 'Counted blocks to twenty without help.', 3],
    ['c02', 'Kind friend', 'character', 'Comforted a classmate who was upset.', 12],
    ['c01', 'Little helper', 'character', 'Packed away the reading corner every day this week.', 5],
    ['c08', 'Colour explorer', 'creativity', 'Mixed three new colours during art time.', 7],
  ]
  return rows.map(([childId, title, category, remarks, daysAgo], i) => ({
    id: `ach-sample-${i + 1}`, childId, title, category, remarks,
    awardedAt: daysBefore(now, daysAgo, 11).toISOString(), awardedBy: 'Teacher Aina',
  }))
}

const sampleAnnouncements = (now: Date): Announcement[] => [
  {
    id: 'ann-1', postedAt: daysBefore(now, 1, 14).toISOString(), title: 'Sports morning',
    message: 'Please send sports shoes and a water bottle next Wednesday.',
  },
  {
    id: 'ann-2', postedAt: daysBefore(now, 3, 10).toISOString(), title: 'Healthy snack week',
    message: 'Children will prepare fruit cups together all of next week.',
  },
]

export function createSeed(now: Date): AppState {
  const past = [3, 2, 1].flatMap((daysAgo) => pastRecords(now, daysAgo))
  const attendance = [...past, ...todaysRecords(now)]
  const state: AppState = {
    version: 2,
    centre: { ...centre },
    classrooms: [{ id: 'bluebirds', name: 'Bluebirds' }, { id: 'sunflowers', name: 'Sunflowers' }],
    children,
    attendance,
    incidents: [],
    invoices: monthlyFees(now),
    registrations: sampleRegistrations(now),
    achievements: sampleAchievements(now),
    announcements: sampleAnnouncements(now),
    parentChildIds: [...DEMO_PARENT_CHILDREN],
    activeChildId: DEMO_PARENT_CHILDREN[0],
    notificationsReadAt: daysBefore(now, 1, 12).toISOString(),
    seededDates: [...new Set([...attendance.map((r) => r.date), toDateKey(now)])],
    activeClassroomId: 'bluebirds',
    clockOverride: null,
  }
  return LATE.reduce(
    (s, [childId, daysAgo]) => syncOvertimeCharge(s, childId, toDateKey(daysBefore(now, daysAgo, 8))),
    state,
  )
}

/** Adds sample attendance the first time a new day is seen. Existing records win. */
export function ensureDay(state: AppState, now: Date): AppState {
  const date = toDateKey(now)
  if (state.seededDates.includes(date)) return state
  const taken = new Set(state.attendance.filter((r) => r.date === date).map((r) => r.childId))
  const fresh = todaysRecords(now).filter((r) => !taken.has(r.childId))
  return { ...state, attendance: [...state.attendance, ...fresh], seededDates: [...state.seededDates, date] }
}
