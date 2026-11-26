import { Pill, type Tone } from '@/components/pill'
import type { InvoiceStatus } from '@/lib/domain/types'

export const INVOICE_STATUS: Record<InvoiceStatus, { label: string; tone: Tone }> = {
  unpaid: { label: 'Unpaid', tone: 'warning' },
  pending: { label: 'Pending', tone: 'info' },
  paid: { label: 'Paid', tone: 'success' },
  failed: { label: 'Payment failed', tone: 'danger' },
}

export function InvoiceStatusPill({ status }: { status: InvoiceStatus }) {
  return <Pill tone={INVOICE_STATUS[status].tone}>{INVOICE_STATUS[status].label}</Pill>
}
