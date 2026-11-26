import { Pill, type Tone } from '@/components/pill'
import { REGISTRATION_LABELS } from '@/lib/domain/registration'
import type { RegistrationStatus } from '@/lib/domain/types'

const TONES: Record<RegistrationStatus, Tone> = {
  pending: 'warning', approved: 'success', rejected: 'danger', correction_requested: 'info',
}

export function RegistrationStatusPill({ status }: { status: RegistrationStatus }) {
  return <Pill tone={TONES[status]}>{REGISTRATION_LABELS[status]}</Pill>
}
