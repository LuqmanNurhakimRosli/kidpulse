import { describe, expect, it } from 'vitest'
import { formatLongDate, formatRM, formatShortDate, formatTime, fromDateKey, greeting, resolveNow, toDateKey } from './time'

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

describe('greetings and dates', () => {
  it.each([[0, 'Good morning'], [11, 'Good morning'], [12, 'Good afternoon'], [18, 'Good afternoon'], [19, 'Good evening']])(
    'greets at %i:00', (h, text) => expect(greeting(new Date(2026, 10, 26, h, 0))).toBe(text))
  it('writes the date in words', () =>
    expect(formatLongDate(new Date(2026, 10, 26, 9, 0))).toBe('Thursday, 26 November 2026'))
})

describe('large amounts', () => {
  it('groups thousands', () => expect(formatRM(181500)).toBe('RM 1,815.00'))
})

describe('short dates', () => {
  it('writes day and short month', () => expect(formatShortDate(new Date(2026, 8, 3))).toBe('3 Sep'))
  it('reads a date key as a local date', () => expect(toDateKey(fromDateKey('2026-11-26'))).toBe('2026-11-26'))
})
