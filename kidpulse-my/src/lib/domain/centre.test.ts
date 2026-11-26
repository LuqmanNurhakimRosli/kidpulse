import { describe, expect, it } from 'vitest'
import { updateCentre, updateChild } from './centre'
import { makeState } from './test-fixtures'

const good = { name: ' New Name ', closingTime: '17:30', graceMinutes: '0', blockMinutes: '30', rateRM: '8' }

describe('centre settings', () => {
  it('saves new rules in sen', () => {
    const r = updateCentre(makeState(), good)
    if (!r.ok) throw new Error()
    expect(r.state.centre).toEqual({ name: 'New Name', closingTime: '17:30', graceMinutes: 0, blockMinutes: 30, ratePerBlockSen: 800 })
  })
  it.each([
    [{ closingTime: '' }, 'closingTime'], [{ graceMinutes: '' }, 'graceMinutes'], [{ graceMinutes: '-1' }, 'graceMinutes'],
    [{ blockMinutes: '0' }, 'blockMinutes'], [{ blockMinutes: '1.5' }, 'blockMinutes'], [{ rateRM: '100000' }, 'rateRM'],
    [{ rateRM: 'abc' }, 'rateRM'], [{ name: ' ' }, 'name'],
  ])('refuses %o and keeps the old rules', (change, field) => {
    const r = updateCentre(makeState(), { ...good, ...change })
    expect(r.ok === false && Object.keys(r.errors)).toEqual([field])
  })
  it('updates a child, splitting allergies', () => {
    const r = updateChild(makeState(), 'c02', {
      classroomId: 'bluebirds', allergies: ' Peanuts , ', careNotes: ' Naps ', guardianName: 'A', guardianPhone: '012-000 0000',
    })
    if (!r.ok) throw new Error()
    expect(r.state.children[1]).toMatchObject({ allergies: ['Peanuts'], careNotes: 'Naps' })
  })
  it('refuses an unknown classroom or missing contact', () => {
    const r = updateChild(makeState(), 'c02', { classroomId: 'x', allergies: '', careNotes: '', guardianName: '', guardianPhone: '' })
    expect(r.ok === false && Object.keys(r.errors)).toEqual(['classroomId', 'guardianName', 'guardianPhone'])
  })
})
