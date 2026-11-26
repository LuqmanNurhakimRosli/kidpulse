import { describe, expect, it } from 'vitest'
import { contrastRatio } from './contrast'
import { STATUS_STYLES } from './status'

describe('design colours', () => {
  it('computes WCAG contrast', () => {
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 0)
  })
  it.each(Object.entries(STATUS_STYLES))('%s text is readable', (_, s) => {
    expect(contrastRatio(s.fg, s.bg)).toBeGreaterThanOrEqual(4.5)
  })
  it.each(['#245B9E', '#0F6B58', '#A83232'])('white on %s is readable', (bg) => {
    expect(contrastRatio('#FFFFFF', bg)).toBeGreaterThanOrEqual(4.5)
  })
})
