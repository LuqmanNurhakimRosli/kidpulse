import { describe, expect, it } from 'vitest'
import { calculateOvertime, describeOvertime, pickupNotice } from './overtime'

const rules = { closingTime: '18:00', graceMinutes: 15, blockMinutes: 15, ratePerBlockSen: 500 }
const at = (h: number, m: number, s = 0) => new Date(2026, 10, 26, h, m, s)

describe('overtime', () => {
  it.each([
    [17, 0, 0, 0, 0], [18, 0, 0, 0, 0], [18, 15, 15, 0, 0], [18, 16, 16, 1, 500],
    [18, 30, 30, 1, 500], [18, 31, 31, 2, 1000], [18, 40, 40, 2, 1000],
  ])('%i:%i', (h, m, lateMinutes, billableBlocks, feeSen) =>
    expect(calculateOvertime(at(h, m), rules)).toEqual({ lateMinutes, billableBlocks, feeSen }))

  it('ignores seconds inside the grace minute', () => expect(calculateOvertime(at(18, 15, 59), rules).feeSen).toBe(0))
  it('follows centre settings', () =>
    expect(calculateOvertime(at(18, 1), { closingTime: '17:30', graceMinutes: 0, blockMinutes: 30, ratePerBlockSen: 800 }).feeSen).toBe(1600))
  it('explains the charge', () => {
    expect(describeOvertime(calculateOvertime(at(18, 10), rules), rules)).toBe('No overtime')
    expect(describeOvertime(calculateOvertime(at(18, 40), rules), rules))
      .toBe('40 min after 6:00 PM, 15 min grace: 2 × RM 5.00 = RM 10.00')
  })
})

describe('pick-up notice', () => {
  it.each([
    [12, 0, null], [17, 44, null],
    [17, 45, 'The centre closes at 6:00 PM'], [18, 0, 'The centre closes at 6:00 PM'],
    [18, 10, 'Closing time has passed'], [18, 40, 'Late fee so far RM 10.00'],
  ])('at %i:%i', (h, m, title) => expect(pickupNotice(at(h, m), rules)?.title ?? null).toBe(title))
  it('says when the grace period ends', () =>
    expect(pickupNotice(at(18, 10), rules)?.detail).toBe('Pick up by 6:15 PM to avoid a late fee.'))
})
