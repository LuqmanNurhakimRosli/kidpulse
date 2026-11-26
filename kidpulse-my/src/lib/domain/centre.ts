import type { AppState, Child } from './types'

/** "Peanuts, eggs" -> ['Peanuts', 'eggs'] */
export const splitList = (text: string) => text.split(',').map((item) => item.trim()).filter(Boolean)

type Result<K extends string> = { ok: true; state: AppState } | { ok: false; errors: Partial<Record<K, string>> }

export interface CentreInput {
  name: string
  closingTime: string
  graceMinutes: string
  blockMinutes: string
  rateRM: string
}

const wholeBetween = (text: string, min: number, max: number) => {
  const n = Number(text)
  return /^\d+$/.test(text.trim()) && n >= min && n <= max
}

export function updateCentre(state: AppState, input: CentreInput): Result<keyof CentreInput> {
  const name = input.name.trim()
  const errors: Partial<Record<keyof CentreInput, string>> = {}
  if (!name || name.length > 80) errors.name = 'Enter a centre name of up to 80 characters'
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.closingTime)) errors.closingTime = 'Choose a closing time'
  if (!wholeBetween(input.graceMinutes, 0, 120)) errors.graceMinutes = 'Enter whole minutes from 0 to 120'
  if (!wholeBetween(input.blockMinutes, 5, 60)) errors.blockMinutes = 'Enter whole minutes from 5 to 60'
  if (!/^\d+(\.\d{1,2})?$/.test(input.rateRM.trim()) || Number(input.rateRM) > 1000)
    errors.rateRM = 'Enter an amount from 0 to 1000'
  if (Object.keys(errors).length) return { ok: false, errors }
  return {
    ok: true,
    state: {
      ...state,
      centre: {
        name,
        closingTime: input.closingTime,
        graceMinutes: Number(input.graceMinutes),
        blockMinutes: Number(input.blockMinutes),
        ratePerBlockSen: Math.round(Number(input.rateRM) * 100),
      },
    },
  }
}

export interface ChildInput {
  classroomId: string
  allergies: string
  careNotes: string
  guardianName: string
  guardianPhone: string
}

export function updateChild(state: AppState, childId: string, input: ChildInput): Result<keyof ChildInput> {
  const guardianName = input.guardianName.trim()
  const guardianPhone = input.guardianPhone.trim()
  const errors: Partial<Record<keyof ChildInput, string>> = {}
  if (!state.classrooms.some((c) => c.id === input.classroomId)) errors.classroomId = 'Choose a classroom'
  if (!guardianName) errors.guardianName = "Enter the parent or guardian's name"
  if (!guardianPhone) errors.guardianPhone = 'Enter a phone number'
  if (Object.keys(errors).length) return { ok: false, errors }
  const change: Partial<Child> = {
    classroomId: input.classroomId,
    allergies: splitList(input.allergies),
    careNotes: input.careNotes.trim() || 'No special instructions.',
    guardianName,
    guardianPhone,
  }
  return { ok: true, state: { ...state, children: state.children.map((c) => (c.id === childId ? { ...c, ...change } : c)) } }
}
