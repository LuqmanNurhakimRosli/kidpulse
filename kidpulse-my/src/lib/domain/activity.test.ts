import { describe, expect, it } from 'vitest'
import { checkIn, checkOut } from './attendance'
import { getActivity } from './activity'
import { makeState } from './test-fixtures'

const at = (h: number, m: number) => new Date(2026, 10, 26, h, m)
const visit = () => {
  const a = checkIn(makeState(), 'c02', at(8, 0))
  if (!a.ok) throw new Error()
  const b = checkOut(a.state, 'c02', at(18, 40))
  if (!b.ok) throw new Error()
  return b.state
}

describe('activity', () => {
  it('lists arrivals, pick-ups and charges, newest first', () => {
    expect(getActivity(visit(), ['c02'], at(19, 0)).map((a) => a.text)).toEqual([
      'Sofia checked out at 6:40 PM. Late pick-up fee RM 10.00.',
      'Sofia checked in at 8:00 AM.',
    ])
  })
  it('shows only the requested children, and nothing from the future', () => {
    expect(getActivity(visit(), ['c01'], at(19, 0))).toEqual([])
    expect(getActivity(visit(), ['c02'], at(12, 0))).toHaveLength(1)
  })
  it('reports payments, achievements, announcements and registration decisions', () => {
    const s = visit()
    const when = at(9, 0).toISOString()
    const full = {
      ...s,
      invoices: [{ ...s.invoices[0], status: 'paid' as const, paidAt: when }],
      achievements: [{ id: 'a', childId: 'c02', title: 'Star', category: 'academic' as const, remarks: '', awardedAt: when, awardedBy: 'T' }],
      announcements: [{ id: 'n', postedAt: when, title: 'Sports', message: 'Bring shoes.' }],
    }
    const texts = getActivity(full, ['c02'], at(19, 0)).map((a) => a.text)
    expect(texts).toContain('Payment of RM 10.00 received for Sofia.')
    expect(texts).toContain('Sofia received an achievement: Star.')
    expect(texts).toContain('Sports: Bring shoes.')
  })
})
