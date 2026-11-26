import { describe, expect, it } from 'vitest'
import { availableSamples, maskId, reviewRegistration, SAMPLE_DOCUMENTS, submitRegistration, type RegistrationInput } from './registration'
import { makeState } from './test-fixtures'

const now = new Date(2026, 10, 26, 10, 0)
const input: RegistrationInput = {
  documentId: 'sample-a',
  details: { childName: ' Idris Hakimi ', mykid: '210905-00-0004', dateOfBirth: '2021-09-05', guardianName: 'Puan Farah' },
  guardianPhone: '012-000 0002', classroomId: 'bluebirds', carePackage: 'full_day', allergies: 'Peanuts, eggs',
  consent: true, fromDemoParent: true,
}
const submitted = () => {
  const r = submitRegistration(makeState(), input, now)
  if (!r.ok) throw new Error(JSON.stringify(r.errors))
  return r
}

describe('registration', () => {
  it('offers sample documents with a confidence for every field', () => {
    for (const d of SAMPLE_DOCUMENTS) expect(Object.keys(d.confidence).sort()).toEqual(Object.keys(d.read).sort())
  })
  it('saves a trimmed pending registration', () => {
    const { registration } = submitted()
    expect(registration).toMatchObject({ status: 'pending', childId: null, details: { childName: 'Idris Hakimi' } })
  })
  it('requires every detail and consent', () => {
    const r = submitRegistration(makeState(), {
      ...input, consent: false, guardianPhone: '', documentId: 'x',
      details: { childName: '', mykid: '123', dateOfBirth: '2030-01-01', guardianName: ' ' },
    }, now)
    expect(r.ok).toBe(false)
    if (r.ok) return
    expect(r.errors).toEqual({
      documentId: 'Choose a sample document', childName: "Enter the child's name",
      mykid: 'Use the form 000000-00-0000', dateOfBirth: 'Enter a date of birth in the past',
      guardianName: "Enter the parent or guardian's name", guardianPhone: 'Enter a phone number',
      consent: 'Consent is needed to register a child',
    })
  })
  it('refuses a number that could belong to a real person', () => {
    const r = submitRegistration(makeState(), { ...input, details: { ...input.details, mykid: '210905-10-1234' } }, now)
    expect(r.ok === false && r.errors.mykid).toBe('Demo numbers have 00 in the middle. Never enter a real number.')
  })
  it('approves once, creating the child, their invoice and parent access', () => {
    const a = submitted()
    const b = reviewRegistration(a.state, a.registration.id, 'approved', '', now)
    if (!b.ok) throw new Error(b.error)
    const child = b.state.children.at(-1)!
    expect(child).toMatchObject({ name: 'Idris Hakimi', classroomId: 'bluebirds', allergies: ['Peanuts', 'eggs'] })
    expect(b.registration).toMatchObject({ status: 'approved', childId: child.id })
    expect(b.state.parentChildIds).toContain(child.id)
    expect(b.state.invoices).toMatchObject([{ childId: child.id, category: 'registration', lines: [{ amountSen: 15000 }] }])
    expect(reviewRegistration(b.state, a.registration.id, 'approved', '', now)).toEqual({ ok: false, error: 'This registration has already been decided.' })
  })
  it('needs a reason to reject or ask for a correction', () => {
    const a = submitted()
    expect(reviewRegistration(a.state, a.registration.id, 'rejected', ' ', now)).toEqual({ ok: false, error: 'Write a reason for the parent.' })
  })
  it('lets the parent resubmit after a correction request only', () => {
    const a = submitted()
    expect(submitRegistration(a.state, input, now, a.registration.id).ok).toBe(false)
    const b = reviewRegistration(a.state, a.registration.id, 'correction_requested', 'Check the name', now)
    if (!b.ok) throw new Error(b.error)
    const c = submitRegistration(b.state, input, now, a.registration.id)
    if (!c.ok) throw new Error()
    expect(c.state.registrations).toHaveLength(1)
    expect(c.registration).toMatchObject({ id: a.registration.id, status: 'pending', reviewNote: '' })
  })
  it('refuses a second open registration for the same MyKid number', () => {
    const r = submitRegistration(submitted().state, input, now)
    expect(r.ok === false && r.errors.mykid).toBe('This child already has a registration')
  })
  it('offers a parent only documents with no open registration', () => {
    expect(availableSamples(makeState()).map((d) => d.id)).toEqual(['sample-a', 'sample-b', 'sample-c'])
    const a = submitted()
    expect(availableSamples(a.state).map((d) => d.id)).toEqual(['sample-b', 'sample-c'])
    const b = reviewRegistration(a.state, a.registration.id, 'rejected', 'Wrong child', now)
    if (!b.ok) throw new Error(b.error)
    expect(availableSamples(b.state)).toHaveLength(3)
  })
  it('masks all but the last four digits', () => expect(maskId('210905-00-0004')).toBe('••••••-••-0004'))
})
