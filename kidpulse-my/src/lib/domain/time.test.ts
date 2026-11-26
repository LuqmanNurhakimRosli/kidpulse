import { describe, expect, it } from 'vitest'
import { formatRM, formatTime, resolveNow, toDateKey } from './time'

const at = (h: number, m: number, s = 0) => new Date(2026, 10, 26, h, m, s)

describe('time', () => {
  it('uses the local date before 8 AM', () => expect(toDateKey(at(0, 30))).toBe('2026-11-26'))
  it('applies a simulated time to today', () => expect(resolveNow(at(9, 0, 45), '18:40')).toEqual(at(18, 40)))
  it.each([null, 'abc', '25:00'])('ignores override %s', (o) => expect(resolveNow(at(9, 0), o)).toEqual(at(9, 0)))
  it.each([[0, 5, '12:05 AM'], [8, 47, '8:47 AM'], [12, 0, '12:00 PM']])('formats %i:%i', (h, m, out) =>
    expect(formatTime(at(h, m))).toBe(out))
  it('formats ringgit', () => {
    expect(formatRM(0)).toBe('RM 0.00')
    expect(formatRM(1000)).toBe('RM 10.00')
  })
})
