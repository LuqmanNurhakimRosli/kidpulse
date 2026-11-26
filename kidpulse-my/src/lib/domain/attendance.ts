import { isChargeSettled, syncOvertimeCharge } from './billing'
import { calculateOvertime } from './overtime'
import { toDateKey } from './time'
import type { AppState, AttendanceRecord, AttendanceStatus, Child } from './types'

export type AttendanceError =
  | 'unknown_child' | 'already_checked_in' | 'already_checked_out' | 'already_absent' | 'not_checked_in' | 'before_check_in'

export type AttendanceResult =
  | { ok: true; state: AppState; record: AttendanceRecord; previous: AttendanceRecord | undefined }
  | { ok: false; error: AttendanceError }

export function getRecord(state: AppState, childId: string, date: string) {
  return state.attendance.find((r) => r.childId === childId && r.date === date)
}

function statusOf(record: AttendanceRecord | undefined): AttendanceStatus {
  if (record?.absent) return 'absent'
  if (record?.checkOutAt) return 'checked_out'
  return record?.checkInAt ? 'checked_in' : 'scheduled'
}

export function getStatus(state: AppState, childId: string, date: string): AttendanceStatus {
  return statusOf(getRecord(state, childId, date))
}

/** Puts a child's record for a day back to `previous`. Late fees follow the record. */
export function restoreRecord(
  state: AppState, childId: string, date: string, previous: AttendanceRecord | undefined,
): AppState {
  const others = state.attendance.filter((r) => r.childId !== childId || r.date !== date)
  const attendance = previous ? [...others, previous] : others
  return syncOvertimeCharge({ ...state, attendance }, childId, date)
}

/** Reverses one action, unless the record has changed since or its late fee is already being paid. */
export function undoAttendance(
  state: AppState, change: { record: AttendanceRecord; previous: AttendanceRecord | undefined },
): AppState {
  const { childId, date } = change.record
  const current = getRecord(state, childId, date)
  if (JSON.stringify(current) !== JSON.stringify(change.record)) return state
  if (change.record.overtimeFeeSen && isChargeSettled(state, childId, date)) return state
  return restoreRecord(state, childId, date, change.previous)
}

const emptyRecord =(childId: string, date: string): AttendanceRecord => ({
  childId, date, checkInAt: null, checkOutAt: null, absent: false, overtimeMinutes: 0, overtimeFeeSen: 0,
})

function commit(state: AppState, childId: string, date: string, record: AttendanceRecord): AttendanceResult {
  const previous = getRecord(state, childId, date)
  return { ok: true, state: restoreRecord(state, childId, date, record), record, previous }
}

const fail = (error: AttendanceError): AttendanceResult => ({ ok: false, error })
const knows = (state: AppState, childId: string) => state.children.some((c) => c.id === childId)

export function checkIn(state: AppState, childId: string, at: Date): AttendanceResult {
  if (!knows(state, childId)) return fail('unknown_child')
  const date = toDateKey(at)
  const status = getStatus(state, childId, date)
  if (status === 'checked_in') return fail('already_checked_in')
  if (status === 'checked_out') return fail('already_checked_out')
  return commit(state, childId, date, { ...emptyRecord(childId, date), checkInAt: at.toISOString() })
}

export function checkOut(state: AppState, childId: string, at: Date): AttendanceResult {
  if (!knows(state, childId)) return fail('unknown_child')
  const date = toDateKey(at)
  const record = getRecord(state, childId, date)
  if (record?.checkOutAt) return fail('already_checked_out')
  if (!record?.checkInAt) return fail('not_checked_in')
  if (at < new Date(record.checkInAt)) return fail('before_check_in')
  const { lateMinutes, feeSen } = calculateOvertime(at, state.centre)
  return commit(state, childId, date, {
    ...record, checkOutAt: at.toISOString(), overtimeMinutes: lateMinutes, overtimeFeeSen: feeSen,
  })
}

export function markAbsent(state: AppState, childId: string, date: string): AttendanceResult {
  if (!knows(state, childId)) return fail('unknown_child')
  const status = getStatus(state, childId, date)
  if (status === 'absent') return fail('already_absent')
  if (status === 'checked_in') return fail('already_checked_in')
  if (status === 'checked_out') return fail('already_checked_out')
  return commit(state, childId, date, { ...emptyRecord(childId, date), absent: true })
}

export function countByStatus(state: AppState, childIds: string[], date: string) {
  const counts: Record<AttendanceStatus, number> = { checked_in: 0, scheduled: 0, checked_out: 0, absent: 0 }
  for (const id of childIds) counts[getStatus(state, id, date)]++
  return counts
}

/** One child's records, newest first. */
export function getHistory(state: AppState, childId: string): AttendanceRecord[] {
  return state.attendance.filter((r) => r.childId === childId).sort((a, b) => b.date.localeCompare(a.date))
}

export interface DayRow {
  child: Child
  status: AttendanceStatus | 'no_record'
  record: AttendanceRecord | undefined
}

/** A classroom on one day. Only today can be "scheduled": other days either have a record or do not. */
export function getDayRows(state: AppState, classroomId: string, date: string, today: string): DayRow[] {
  return state.children
    .filter((c) => c.classroomId === classroomId)
    .map((child) => {
      const record = getRecord(state, child.id, date)
      const status = record || date === today ? statusOf(record) : 'no_record'
      return { child, status, record }
    })
}

const ERROR_MESSAGES: Record<AttendanceError, (name: string) => string> = {
  unknown_child: () => 'This badge does not match a child.',
  already_checked_in: (name) => `${name} is already checked in.`,
  already_checked_out: (name) => `${name} has already checked out today.`,
  already_absent: (name) => `${name} is already marked absent.`,
  not_checked_in: (name) => `${name} is not checked in.`,
  before_check_in: () => 'Check-out time is earlier than check-in. Check the demo clock.',
}

export function attendanceErrorMessage(error: AttendanceError, childName: string): string {
  return ERROR_MESSAGES[error](childName)
}
