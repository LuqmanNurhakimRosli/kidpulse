import { describe, expect, it } from 'vitest'
import { createAchievement } from './achievements'
import { makeState } from './test-fixtures'

const input = { childId: 'c02', title: ' Counted to ten ', category: 'academic' as const, remarks: '', awardedBy: 'Teacher Aina' }

describe('achievements', () => {
  it('saves newest first, remarks optional', () => {
    const r = createAchievement(makeState(), input, new Date(2026, 10, 26))
    if (!r.ok) throw new Error()
    expect(r.state.achievements[0]).toMatchObject({ title: 'Counted to ten', childId: 'c02' })
  })
  it('requires a child and a short title', () => {
    const r = createAchievement(makeState(), { ...input, childId: '', title: 'x'.repeat(81) }, new Date())
    expect(r).toEqual({ ok: false, errors: { childId: 'Choose a child', title: 'Keep the title under 80 characters' } })
  })
})
