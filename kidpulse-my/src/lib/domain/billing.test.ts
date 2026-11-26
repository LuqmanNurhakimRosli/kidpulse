import { describe, expect, it } from 'vitest'
import { checkIn, checkOut, undoAttendance, type AttendanceResult } from './attendance'
import { invoiceTotal, outstandingSen, payInvoice, resolvePayment, type PaymentResult } from './billing'
import { makeState } from './test-fixtures'
import type { AppState } from './types'

const at = (day: number, h: number, m: number) => new Date(2026, 10, day, h, m)
const must = <T extends AttendanceResult | PaymentResult>(r: T) => {
  if (!r.ok) throw new Error(r.error)
  return r as Extract<T, { ok: true }>
}
/** Checks Sofia in and out on one day. */
const visit = (s: AppState, day: number, h: number, m: number) =>
  must(checkOut(must(checkIn(s, 'c02', at(day, 8, 0))).state, 'c02', at(day, h, m)))

describe('overtime charges', () => {
  it('bills a late pick-up as one itemised line', () => {
    const r = visit(makeState(), 26, 18, 40)
    expect(r.state.invoices).toHaveLength(1)
    expect(r.state.invoices[0]).toMatchObject({ childId: 'c02', category: 'overtime', month: '2026-11', status: 'unpaid' })
    expect(r.state.invoices[0].lines).toEqual([
      { date: '2026-11-26', description: 'Late pick-up at 6:40 PM (40 min after closing)', amountSen: 1000 },
    ])
  })
  it('adds nothing for an on-time pick-up', () => expect(visit(makeState(), 26, 18, 10).state.invoices).toEqual([]))
  it('joins the open invoice of the same month', () => {
    const s = visit(visit(makeState(), 25, 18, 20).state, 26, 18, 40).state
    expect(s.invoices).toHaveLength(1)
    expect(invoiceTotal(s.invoices[0])).toBe(1500)
  })
  it('removes the line on undo, leaving no empty invoice', () => {
    const r = visit(makeState(), 26, 18, 40)
    expect(undoAttendance(r.state, r).invoices).toEqual([])
  })
  it('keeps a paid charge and refuses to undo it', () => {
    const r = visit(makeState(), 26, 18, 40)
    const paid = must(payInvoice(r.state, r.state.invoices[0].id, 'fpx', 'paid', at(26, 19, 0))).state
    expect(undoAttendance(paid, r)).toBe(paid)
  })
  it('opens a new invoice once the earlier one is paid', () => {
    const first = visit(makeState(), 25, 18, 20).state
    const paid = must(payInvoice(first, first.invoices[0].id, 'fpx', 'paid', at(25, 19, 0))).state
    const s = visit(paid, 26, 18, 40).state
    expect(s.invoices.map((i) => [i.status, invoiceTotal(i)])).toEqual([['paid', 500], ['unpaid', 1000]])
    expect(outstandingSen(s.invoices)).toBe(1000)
  })
})

describe('payments', () => {
  const owing = () => visit(makeState(), 26, 18, 40).state
  const pay = (s: AppState, outcome: 'paid' | 'pending' | 'failed') =>
    payInvoice(s, s.invoices[0].id, 'duitnow', outcome, at(26, 19, 0))

  it('records a successful payment', () => {
    expect(must(pay(owing(), 'paid')).invoice).toMatchObject({ status: 'paid', method: 'duitnow', paidAt: at(26, 19, 0).toISOString() })
  })
  it('allows a retry after failure', () => {
    const failed = must(pay(owing(), 'failed')).state
    expect(failed.invoices[0]).toMatchObject({ status: 'failed', paidAt: null })
    expect(pay(failed, 'paid').ok).toBe(true)
  })
  it('refuses to pay twice or over a pending payment', () => {
    expect(pay(must(pay(owing(), 'paid')).state, 'paid')).toEqual({ ok: false, error: 'already_paid' })
    expect(pay(must(pay(owing(), 'pending')).state, 'paid')).toEqual({ ok: false, error: 'already_pending' })
    expect(payInvoice(owing(), 'nope', 'fpx', 'paid', at(26, 19, 0))).toEqual({ ok: false, error: 'unknown_invoice' })
  })
  it('resolves only pending payments', () => {
    const pending = must(pay(owing(), 'pending')).state
    expect(must(resolvePayment(pending, pending.invoices[0].id, 'paid', at(27, 9, 0))).invoice.status).toBe('paid')
    expect(resolvePayment(owing(), owing().invoices[0].id, 'paid', at(27, 9, 0)).ok).toBe(false)
  })
})
