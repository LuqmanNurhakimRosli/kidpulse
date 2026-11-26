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
