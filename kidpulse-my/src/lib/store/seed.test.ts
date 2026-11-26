import { describe, expect, it } from 'vitest'
import { countByStatus, getHistory } from '@/lib/domain/attendance'
import type { AppState } from '@/lib/domain/types'
import { createSeed, ensureDay } from './seed'

const now = new Date(2026, 10, 26, 9, 0)
const ids = (s: AppState, room: string) => s.children.filter((c) => c.classroomId === room).map((c) => c.id)

describe('sample data', () => {
  it('seeds both classrooms', () => {
    const s = createSeed(now)
    expect(countByStatus(s, ids(s, 'bluebirds'), '2026-11-26')).toEqual({ checked_in: 7, scheduled: 3, checked_out: 1, absent: 1 })
    expect(countByStatus(s, ids(s, 'sunflowers'), '2026-11-26')).toEqual({ checked_in: 5, scheduled: 2, checked_out: 0, absent: 1 })
    expect(getHistory(s, 'c02')).toHaveLength(3)
  })
  it('seeds money owed, including one earlier late pick-up for the demo parent', () => {
    const s = createSeed(now)
    expect(s.parentChildIds).toEqual(['c02', 'c01'])
    expect(s.invoices.filter((i) => i.childId === 'c02').map((i) => [i.category, i.status, i.lines[0].amountSen]))
      .toEqual([['monthly_fee', 'unpaid', 45000], ['overtime', 'unpaid', 1000]])
    expect(s.registrations.map((r) => r.status)).toEqual(['pending', 'pending'])
  })
  it('never seeds a time in the future', () => {
    const early = new Date(2026, 10, 26, 6, 0)
    for (const r of createSeed(early).attendance)
      for (const t of [r.checkInAt, r.checkOutAt]) if (t) expect(new Date(t) <= early).toBe(true)
  })
  it('adds a new day once and leaves history alone', () => {
    const s = createSeed(now)
    expect(ensureDay(s, now)).toBe(s)
    const next = ensureDay(s, new Date(2026, 10, 27, 9, 0))
    expect(next.attendance.filter((r) => r.date === '2026-11-26')).toEqual(s.attendance.filter((r) => r.date === '2026-11-26'))
    expect(countByStatus(next, ids(next, 'bluebirds'), '2026-11-27').checked_in).toBe(7)
  })
})
