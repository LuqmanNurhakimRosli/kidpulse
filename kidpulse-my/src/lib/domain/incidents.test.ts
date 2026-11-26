import { describe, expect, it } from 'vitest'
import { createIncident } from './incidents'
import { makeState } from './test-fixtures'

const input = { childId: 'c02', type: 'injury' as const, description: ' Grazed knee ', actionTaken: 'Cleaned and covered' }

describe('incidents', () => {
  it('saves a trimmed report, newest first', () => {
    const a = createIncident(makeState(), input, new Date(2026, 10, 26, 10, 0))
    if (!a.ok) throw new Error()
    expect(a.incident.description).toBe('Grazed knee')
    const b = createIncident(a.state, { ...input, description: 'Fever' }, new Date(2026, 10, 26, 11, 0))
    if (!b.ok) throw new Error()
    expect(b.state.incidents[0]).toBe(b.incident)
    expect(b.state.incidents).toHaveLength(2)
  })
  it('rejects missing and oversized fields', () => {
    const r = createIncident(makeState(), { ...input, childId: '', description: '  ', actionTaken: 'x'.repeat(501) }, new Date())
    expect(r).toEqual({
      ok: false,
      errors: { childId: 'Choose a child', description: 'Describe what happened', actionTaken: 'Keep this under 500 characters' },
    })
  })
})
