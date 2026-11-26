import { splitList } from './centre'
import { newId } from './ids'
import { toDateKey } from './time'
import type {
  AppState, CarePackage, Child, Invoice, Registration, RegistrationDetails, RegistrationStatus,
} from './types'

export interface SampleDocument {
  id: string
  label: string
  /** What the page itself says. */
  printed: RegistrationDetails
  /** What the simulated reader returns, with its confidence from 0 to 1. */
  read: RegistrationDetails
  confidence: Record<keyof RegistrationDetails, number>
}

const sample = (
  id: string, label: string, printed: RegistrationDetails,
  misread: Partial<RegistrationDetails>, confidence: [number, number, number, number],
): SampleDocument => ({
  id, label, printed, read: { ...printed, ...misread },
  confidence: { childName: confidence[0], mykid: confidence[1], dateOfBirth: confidence[2], guardianName: confidence[3] },
})

export const SAMPLE_DOCUMENTS: SampleDocument[] = [
  sample('sample-a', 'Sample A: Idris', { childName: 'Idris Hakimi', mykid: '210905-00-0004', dateOfBirth: '2021-09-05', guardianName: 'Puan Farah' },
    { dateOfBirth: '2021-09-06' }, [0.97, 0.95, 0.58, 0.93]),
  sample('sample-b', 'Sample B: Nadia', { childName: 'Nadia Zulaikha', mykid: '220608-00-0002', dateOfBirth: '2022-06-08', guardianName: 'Encik Hakim' },
    { childName: 'Nadia Zulaikah' }, [0.62, 0.91, 0.96, 0.9]),
  sample('sample-c', 'Sample C: Ethan', { childName: 'Ethan Chua', mykid: '210114-00-0003', dateOfBirth: '2021-01-14', guardianName: 'Chua Li Ting' },
    {}, [0.98, 0.96, 0.97, 0.94]),
]

export const PACKAGES: { value: CarePackage; label: string; feeSen: number }[] = [
  { value: 'full_day', label: 'Full day', feeSen: 45000 },
  { value: 'half_day', label: 'Half day', feeSen: 30000 },
  { value: 'transit', label: 'Transit', feeSen: 20000 },
]
export const REGISTRATION_FEE_SEN = 15000

export const REGISTRATION_LABELS: Record<RegistrationStatus, string> = {
  pending: 'Waiting for review',
  approved: 'Approved',
  rejected: 'Rejected',
  correction_requested: 'Correction requested',
}

const hasOpenRegistration = (state: AppState, mykid: string, replaceId?: string) =>
  state.registrations.some((r) => r.id !== replaceId && r.status !== 'rejected' && r.details.mykid === mykid)

/** Sample documents the parent can still register: the others already have a registration. */
export const availableSamples = (state: AppState) =>
  SAMPLE_DOCUMENTS.filter((d) => !hasOpenRegistration(state, d.printed.mykid))

/** Hides everything but the last four digits of an identity number. */
export const maskId = (id: string) => `••••••-••-${id.slice(-4)}`

export interface RegistrationInput {
  documentId: string
  details: RegistrationDetails
  guardianPhone: string
  classroomId: string
  carePackage: CarePackage
  allergies: string
  consent: boolean
  fromDemoParent: boolean
}

export type RegistrationErrors = Partial<Record<
  'documentId' | 'guardianPhone' | 'classroomId' | 'consent' | keyof RegistrationDetails, string
>>

export type SubmitResult =
  | { ok: true; state: AppState; registration: Registration }
  | { ok: false; errors: RegistrationErrors }

function mykidError(state: AppState, mykid: string, replaceId?: string) {
  const match = mykid.match(/^\d{6}-(\d{2})-\d{4}$/)
  if (!match) return 'Use the form 000000-00-0000'
  if (match[1] !== '00') return 'Demo numbers have 00 in the middle. Never enter a real number.'
  return hasOpenRegistration(state, mykid, replaceId) ? 'This child already has a registration' : undefined
}

/** Saves a new registration, or resubmits one that was sent back for correction. */
export function submitRegistration(
  state: AppState, input: RegistrationInput, at: Date, replaceId?: string,
): SubmitResult {
  const details: RegistrationDetails = {
    childName: input.details.childName.trim(),
    mykid: input.details.mykid.trim(),
    dateOfBirth: input.details.dateOfBirth,
    guardianName: input.details.guardianName.trim(),
  }
  const guardianPhone = input.guardianPhone.trim()
  const replaced = state.registrations.find((r) => r.id === replaceId)
  const errors: RegistrationErrors = {}

  if (replaceId && replaced?.status !== 'correction_requested') errors.documentId = 'This registration cannot be changed.'
  else if (!SAMPLE_DOCUMENTS.some((d) => d.id === input.documentId)) errors.documentId = 'Choose a sample document'
  if (!details.childName || details.childName.length > 80) errors.childName = "Enter the child's name"
  const idError = mykidError(state, details.mykid, replaceId)
  if (idError) errors.mykid = idError
  if (!/^\d{4}-\d{2}-\d{2}$/.test(details.dateOfBirth) || details.dateOfBirth >= toDateKey(at))
    errors.dateOfBirth = 'Enter a date of birth in the past'
  if (!details.guardianName || details.guardianName.length > 80) errors.guardianName = "Enter the parent or guardian's name"
  if (!/^[\d+][\d -]{6,19}$/.test(guardianPhone)) errors.guardianPhone = 'Enter a phone number'
  if (!state.classrooms.some((c) => c.id === input.classroomId)) errors.classroomId = 'Choose a classroom'
  if (!input.consent) errors.consent = 'Consent is needed to register a child'
  if (Object.keys(errors).length) return { ok: false, errors }

  const registration: Registration = {
    id: replaced?.id ?? newId('reg', at), submittedAt: at.toISOString(), status: 'pending',
    documentId: input.documentId, details, guardianPhone, classroomId: input.classroomId,
    carePackage: input.carePackage, allergies: input.allergies.trim(), fromDemoParent: input.fromDemoParent,
    reviewNote: '', reviewedAt: null, childId: null,
  }
  const registrations = replaced
    ? state.registrations.map((r) => (r.id === replaced.id ? registration : r))
    : [registration, ...state.registrations]
  return { ok: true, state: { ...state, registrations }, registration }
}

export type ReviewDecision = Exclude<RegistrationStatus, 'pending'>
export type ReviewResult =
  | { ok: true; state: AppState; registration: Registration }
  | { ok: false; error: string }

/** A decision on a pending registration. Approval enrols the child and raises the registration fee. */
export function reviewRegistration(
  state: AppState, id: string, decision: ReviewDecision, note: string, at: Date,
): ReviewResult {
  const found = state.registrations.find((r) => r.id === id)
  if (!found) return { ok: false, error: 'This registration no longer exists.' }
  if (found.status !== 'pending') return { ok: false, error: 'This registration has already been decided.' }
  const reviewNote = note.trim()
  if (decision !== 'approved' && !reviewNote) return { ok: false, error: 'Write a reason for the parent.' }

  const childId = decision === 'approved' ? newId('child', at) : null
  const registration: Registration = { ...found, status: decision, reviewNote, reviewedAt: at.toISOString(), childId }
  const next = { ...state, registrations: state.registrations.map((r) => (r.id === id ? registration : r)) }
  if (!childId) return { ok: true, state: next, registration }

  const child: Child = {
    id: childId, name: found.details.childName, classroomId: found.classroomId, allergies: splitList(found.allergies),
    careNotes: 'No special instructions.', guardianName: found.details.guardianName, guardianPhone: found.guardianPhone,
  }
  const date = toDateKey(at)
  const invoice: Invoice = {
    id: newId('inv', at), childId, category: 'registration', month: date.slice(0, 7), issuedOn: date,
    lines: [{ date, description: 'Registration fee', amountSen: REGISTRATION_FEE_SEN }],
    status: 'unpaid', method: null, paidAt: null,
  }
  return {
    ok: true,
    registration,
    state: {
      ...next,
      children: [...next.children, child],
      invoices: [...next.invoices, invoice],
      parentChildIds: found.fromDemoParent ? [...next.parentChildIds, childId] : next.parentChildIds,
    },
  }
}
