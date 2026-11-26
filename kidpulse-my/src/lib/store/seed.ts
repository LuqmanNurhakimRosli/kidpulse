import { toDateKey } from '@/lib/domain/time'
import type { AppState, AttendanceRecord, AttendanceStatus, Child } from '@/lib/domain/types'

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

const children: Child[] = ROWS.map(([id, name, classroomId, , allergy, careNote], i) => ({
  id,
  name,
  classroomId,
  allergies: allergy ? [allergy] : [],
  careNotes: careNote ?? 'No special instructions.',
  guardianName: `${name}'s parent`,
  guardianPhone: `012-000 00${String(i + 1).padStart(2, '0')}`,
}))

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

function pastRecords(now: Date, daysAgo: number): AttendanceRecord[] {
  const at = (hours: number, minutes: number) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo, hours, minutes)
  const date = toDateKey(at(8, 0))
  return children.map((c) =>
    record(c.id, date, { checkInAt: at(8, 0).toISOString(), checkOutAt: at(17, 30).toISOString() }))
}

export function createSeed(now: Date): AppState {
  const past = [3, 2, 1].flatMap((daysAgo) => pastRecords(now, daysAgo))
  const attendance = [...past, ...todaysRecords(now)]
  return {
    version: 1,
    centre: { name: 'Taska Pelangi Ceria', closingTime: '18:00', graceMinutes: 15, blockMinutes: 15, ratePerBlockSen: 500 },
    classrooms: [{ id: 'bluebirds', name: 'Bluebirds' }, { id: 'sunflowers', name: 'Sunflowers' }],
    children,
    attendance,
    incidents: [],
    seededDates: [...new Set([...attendance.map((r) => r.date), toDateKey(now)])],
    activeClassroomId: 'bluebirds',
    clockOverride: null,
  }
}

/** Adds sample attendance the first time a new day is seen. Existing records win. */
export function ensureDay(state: AppState, now: Date): AppState {
  const date = toDateKey(now)
  if (state.seededDates.includes(date)) return state
  const taken = new Set(state.attendance.filter((r) => r.date === date).map((r) => r.childId))
  const fresh = todaysRecords(now).filter((r) => !taken.has(r.childId))
  return { ...state, attendance: [...state.attendance, ...fresh], seededDates: [...state.seededDates, date] }
}
