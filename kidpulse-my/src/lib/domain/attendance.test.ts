import { describe, expect, it } from 'vitest'
import {
  attendanceErrorMessage, checkIn, checkOut, countByStatus, getDayRows, getHistory, getStatus, markAbsent, restoreRecord, undoAttendance,
  type AttendanceResult,
} from './attendance'
import { makeState } from './test-fixtures'

const day = '2026-11-26'
const at = (h: number, m: number) => new Date(2026, 10, 26, h, m)
const must = (r: AttendanceResult) => { if (!r.ok) throw new Error(r.error); return r }
const errorOf = (r: AttendanceResult) => (r.ok ? null : r.error)

describe('attendance', () => {
  it('checks in without mutating the input', () => {
    const s = makeState()
    const r = must(checkIn(s, 'c02', at(8, 0)))
    expect(getStatus(r.state, 'c02', day)).toBe('checked_in')
    expect(s.attendance).toHaveLength(0)
  })
  it('rejects a repeat check-in', () => {
    const r = must(checkIn(makeState(), 'c02', at(8, 0)))
    expect(errorOf(checkIn(r.state, 'c02', at(8, 1)))).toBe('already_checked_in')
  })
  it('charges overtime on late check-out and keeps the previous record', () => {
    const a = must(checkIn(makeState(), 'c02', at(8, 0)))
    const b = must(checkOut(a.state, 'c02', at(18, 40)))
    expect(b.record).toMatchObject({ overtimeMinutes: 40, overtimeFeeSen: 1000 })
    expect(b.previous).toEqual(a.record)
    expect(errorOf(checkIn(b.state, 'c02', at(19, 0)))).toBe('already_checked_out')
    expect(errorOf(checkOut(b.state, 'c02', at(19, 0)))).toBe('already_checked_out')
  })
  it('rejects check-out when not checked in or before check-in', () => {
    expect(errorOf(checkOut(makeState(), 'c02', at(9, 0)))).toBe('not_checked_in')
    const a = must(checkIn(makeState(), 'c02', at(9, 0)))
    expect(errorOf(checkOut(a.state, 'c02', at(8, 30)))).toBe('before_check_in')
  })
  it('lets an absent child arrive, but not a present child be absent', () => {
    const a = must(markAbsent(makeState(), 'c02', day))
    expect(errorOf(markAbsent(a.state, 'c02', day))).toBe('already_absent')
    const b = must(checkIn(a.state, 'c02', at(10, 0)))
    expect(b.record.absent).toBe(false)
    expect(errorOf(markAbsent(b.state, 'c02', day))).toBe('already_checked_in')
  })
  it('undoes an action', () => {
    const r = must(checkIn(makeState(), 'c02', at(8, 0)))
    expect(getStatus(restoreRecord(r.state, 'c02', day, r.previous), 'c02', day)).toBe('scheduled')
  })
  it('starts a new day clean when yesterday was never checked out', () => {
    const y = must(checkIn(makeState(), 'c02', new Date(2026, 10, 25, 8, 0)))
    expect(getStatus(y.state, 'c02', day)).toBe('scheduled')
    expect(errorOf(checkOut(y.state, 'c02', at(9, 0)))).toBe('not_checked_in')
  })
  it('counts statuses and orders history', () => {
    const y = must(checkIn(makeState(), 'c02', new Date(2026, 10, 25, 8, 0)))
    const t = must(checkIn(y.state, 'c02', at(8, 0)))
    expect(countByStatus(t.state, ['c01', 'c02'], day)).toEqual({ checked_in: 1, scheduled: 1, checked_out: 0, absent: 0 })
    expect(getHistory(t.state, 'c02').map((r) => r.date)).toEqual([day, '2026-11-25'])
  })
  it('undoes only while the record is unchanged', () => {
    const a = must(checkIn(makeState(), 'c02', at(8, 0)))
    expect(getStatus(undoAttendance(a.state, a), 'c02', day)).toBe('scheduled')
    const b = must(checkOut(a.state, 'c02', at(17, 0)))
    expect(undoAttendance(b.state, a)).toBe(b.state)
  })
  it('lists a classroom day', () => {
    const s = must(checkIn(makeState(), 'c02', at(8, 0))).state
    expect(getDayRows(s, 'bluebirds', day, day).map((r) => r.status)).toEqual(['scheduled', 'checked_in'])
    expect(getDayRows(s, 'bluebirds', '2026-11-20', day).map((r) => r.status)).toEqual(['no_record', 'no_record'])
  })
  it('rejects an unknown child', () => expect(errorOf(checkIn(makeState(), 'nope', at(8, 0)))).toBe('unknown_child'))
  it('words errors for people', () => {
    expect(attendanceErrorMessage('already_checked_in', 'Sofia')).toBe('Sofia is already checked in.')
    expect(attendanceErrorMessage('already_checked_out', 'Sofia')).toBe('Sofia has already checked out today.')
    expect(attendanceErrorMessage('already_absent', 'Sofia')).toBe('Sofia is already marked absent.')
    expect(attendanceErrorMessage('not_checked_in', 'Sofia')).toBe('Sofia is not checked in.')
    expect(attendanceErrorMessage('before_check_in', 'Sofia')).toBe('Check-out time is earlier than check-in. Check the demo clock.')
    expect(attendanceErrorMessage('unknown_child', '')).toBe('This badge does not match a child.')
  })
})
