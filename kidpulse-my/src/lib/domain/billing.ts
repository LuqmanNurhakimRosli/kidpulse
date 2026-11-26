import { newId } from './ids'
import { formatTime, toDateKey } from './time'
import type { AppState, AttendanceRecord, Invoice, InvoiceStatus, PaymentMethod } from './types'

export const CATEGORY_LABELS: Record<Invoice['category'], string> = {
  monthly_fee: 'Monthly fee',
  registration: 'Registration',
  overtime: 'Late pick-up',
}

export const invoiceTotal = (invoice: Invoice) => invoice.lines.reduce((sum, line) => sum + line.amountSen, 0)

/** Everything not yet received, including payments still pending. */
export const outstandingSen = (invoices: Invoice[]) =>
  invoices.filter((i) => i.status !== 'paid').reduce((sum, i) => sum + invoiceTotal(i), 0)

/** Open invoices can still be paid and changed. */
export const isOpen = (invoice: Invoice) => invoice.status === 'unpaid' || invoice.status === 'failed'

const coversDay = (invoice: Invoice, childId: string, date: string) =>
  invoice.category === 'overtime' && invoice.childId === childId && invoice.lines.some((l) => l.date === date)

/** True once a day's late fee is paid or on its way, so it must not change. */
export const isChargeSettled = (state: AppState, childId: string, date: string) =>
  state.invoices.some((i) => !isOpen(i) && coversDay(i, childId, date))

/** Makes the open overtime invoices agree with one child's attendance record for one day. */
export function syncOvertimeCharge(state: AppState, childId: string, date: string): AppState {
  if (isChargeSettled(state, childId, date)) return state
  const record: AttendanceRecord | undefined = state.attendance.find((r) => r.childId === childId && r.date === date)
  const invoices = state.invoices.flatMap((invoice) => {
    if (!coversDay(invoice, childId, date)) return [invoice]
    const lines = invoice.lines.filter((l) => l.date !== date)
    return lines.length ? [{ ...invoice, lines }] : []
  })
  if (!record?.overtimeFeeSen || !record.checkOutAt) {
    const changed = invoices.length !== state.invoices.length || invoices.some((i, n) => i !== state.invoices[n])
    return changed ? { ...state, invoices } : state
  }

  const checkedOut = new Date(record.checkOutAt)
  const line = {
    date,
    description: `Late pick-up at ${formatTime(checkedOut)} (${record.overtimeMinutes} min after closing)`,
    amountSen: record.overtimeFeeSen,
  }
  const month = date.slice(0, 7)
  const open = invoices.find((i) => i.category === 'overtime' && i.childId === childId && i.month === month && isOpen(i))
  if (open) {
    const lines = [...open.lines, line].sort((a, b) => a.date.localeCompare(b.date))
    return { ...state, invoices: invoices.map((i) => (i === open ? { ...open, lines } : i)) }
  }
  const invoice: Invoice = {
    id: newId('inv', checkedOut), childId, category: 'overtime', month, issuedOn: toDateKey(checkedOut),
    lines: [line], status: 'unpaid', method: null, paidAt: null,
  }
  return { ...state, invoices: [...invoices, invoice] }
}

export type PaymentError = 'unknown_invoice' | 'already_paid' | 'already_pending' | 'not_pending'
export type PaymentOutcome = Exclude<InvoiceStatus, 'unpaid'>
export type PaymentResult = { ok: true; state: AppState; invoice: Invoice } | { ok: false; error: PaymentError }

export const PAYMENT_ERRORS: Record<PaymentError, string> = {
  unknown_invoice: 'This invoice no longer exists.',
  already_paid: 'This invoice is already paid.',
  already_pending: 'A payment for this invoice is still pending.',
  not_pending: 'This invoice has no pending payment.',
}

function settle(state: AppState, id: string, method: PaymentMethod, outcome: PaymentOutcome, at: Date): PaymentResult {
  let invoice: Invoice | undefined
  const invoices = state.invoices.map((i) => {
    if (i.id !== id) return i
    invoice = { ...i, status: outcome, method, paidAt: outcome === 'paid' ? at.toISOString() : null }
    return invoice
  })
  return invoice ? { ok: true, state: { ...state, invoices }, invoice } : { ok: false, error: 'unknown_invoice' }
}

/** Simulates a payment attempt. Only unpaid or failed invoices accept one. */
export function payInvoice(
  state: AppState, id: string, method: PaymentMethod, outcome: PaymentOutcome, at: Date,
): PaymentResult {
  const invoice = state.invoices.find((i) => i.id === id)
  if (!invoice) return { ok: false, error: 'unknown_invoice' }
  if (invoice.status === 'paid') return { ok: false, error: 'already_paid' }
  if (invoice.status === 'pending') return { ok: false, error: 'already_pending' }
  return settle(state, id, method, outcome, at)
}

export function resolvePayment(state: AppState, id: string, outcome: 'paid' | 'failed', at: Date): PaymentResult {
  const invoice = state.invoices.find((i) => i.id === id)
  if (!invoice) return { ok: false, error: 'unknown_invoice' }
  if (invoice.status !== 'pending') return { ok: false, error: 'not_pending' }
  return settle(state, id, invoice.method ?? 'fpx', outcome, at)
}

/** Printed on receipts. */
export const receiptNumber = (invoice: Invoice) => `DEMO-${invoice.id.slice(-8).toUpperCase()}`
