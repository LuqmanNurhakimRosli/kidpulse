import { formatRM, formatTime } from './time'
import type { Centre } from './types'

export type OvertimeRules = Omit<Centre, 'name'>

export interface Overtime {
  lateMinutes: number
  billableBlocks: number
  feeSen: number
}

function closingOn(day: Date, closingTime: string): Date {
  const [hours, minutes] = closingTime.split(':').map(Number)
  const closing = new Date(day)
  closing.setHours(hours, minutes, 0, 0)
  return closing
}

export function calculateOvertime(checkOutAt: Date, rules: OvertimeRules): Overtime {
  const late = checkOutAt.getTime() - closingOn(checkOutAt, rules.closingTime).getTime()
  const lateMinutes = Math.max(0, Math.floor(late / 60_000))
  const billableBlocks = Math.ceil(Math.max(0, lateMinutes - rules.graceMinutes) / rules.blockMinutes)
  return { lateMinutes, billableBlocks, feeSen: billableBlocks * rules.ratePerBlockSen }
}

export function describeOvertime(o: Overtime, rules: OvertimeRules): string {
  if (o.feeSen === 0) return 'No overtime'
  const closing = formatTime(closingOn(new Date(2000, 0, 1), rules.closingTime))
  return `${o.lateMinutes} min after ${closing}, ${rules.graceMinutes} min grace: ${o.billableBlocks} × ${formatRM(rules.ratePerBlockSen)} = ${formatRM(o.feeSen)}`
}

export interface PickupNotice {
  tone: 'info' | 'warning' | 'danger'
  title: string
  detail: string
}

/** What to tell a parent whose child is still at the centre, from 15 minutes before closing. */
export function pickupNotice(now: Date, rules: OvertimeRules): PickupNotice | null {
  const closing = closingOn(now, rules.closingTime)
  if (now.getTime() < closing.getTime() - 15 * 60_000) return null
  const graceEnds = formatTime(new Date(closing.getTime() + rules.graceMinutes * 60_000))
  const overtime = calculateOvertime(now, rules)
  if (overtime.feeSen > 0)
    return { tone: 'danger', title: `Late fee so far ${formatRM(overtime.feeSen)}`, detail: describeOvertime(overtime, rules) }
  const detail = `Pick up by ${graceEnds} to avoid a late fee.`
  return now > closing
    ? { tone: 'warning', title: 'Closing time has passed', detail }
    : { tone: 'info', title: `The centre closes at ${formatTime(closing)}`, detail }
}
