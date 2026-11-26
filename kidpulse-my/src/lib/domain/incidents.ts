import { newId } from './ids'
import type { AppState, Incident, IncidentType } from './types'

export const INCIDENT_TYPES: { value: IncidentType; label: string }[] = [
  { value: 'injury', label: 'Injury' },
  { value: 'illness', label: 'Illness' },
  { value: 'behaviour', label: 'Behaviour' },
  { value: 'other', label: 'Other' },
]

export interface IncidentInput {
  childId: string
  type: IncidentType
  description: string
  actionTaken: string
}

export type IncidentResult =
  | { ok: true; state: AppState; incident: Incident }
  | { ok: false; errors: Partial<Record<keyof IncidentInput, string>> }

const textError = (text: string, missing: string) => {
  if (!text) return missing
  return text.length > 500 ? 'Keep this under 500 characters' : undefined
}

export function createIncident(state: AppState, input: IncidentInput, at: Date): IncidentResult {
  const description = input.description.trim()
  const actionTaken = input.actionTaken.trim()
  const errors: Partial<Record<keyof IncidentInput, string>> = {}
  if (!state.children.some((c) => c.id === input.childId)) errors.childId = 'Choose a child'
  const descriptionError = textError(description, 'Describe what happened')
  if (descriptionError) errors.description = descriptionError
  const actionError = textError(actionTaken, 'Record the action taken')
  if (actionError) errors.actionTaken = actionError
  if (Object.keys(errors).length) return { ok: false, errors }

  const incident: Incident = {
    id: newId('inc', at), childId: input.childId, type: input.type, occurredAt: at.toISOString(), description, actionTaken,
  }
  return { ok: true, state: { ...state, incidents: [incident, ...state.incidents] }, incident }
}
