import { invoiceTotal } from './billing'
import { formatRM, formatTime } from './time'
import type { AppState } from './types'

export type ActivityKind = 'attendance' | 'payment' | 'achievement' | 'announcement' | 'registration'

export interface Activity {
  id: string
  at: string
  kind: ActivityKind
  childId: string | null
  text: string
}

const DECISIONS = { approved: 'was approved', rejected: 'was rejected', correction_requested: 'needs a correction' }

/**
 * Everything that has happened for these children, newest first. Derived from the
 * records, so undo or correction never leaves a stale message behind.
 */
export function getActivity(
  state: AppState, childIds: string[], now: Date, audience: 'parent' | 'admin' = 'parent',
): Activity[] {
  const wanted = new Set(childIds)
  const name = (id: string) => state.children.find((c) => c.id === id)?.name ?? 'A child'
  const items: Activity[] = []
  const add = (id: string, at: string | null, kind: ActivityKind, childId: string | null, text: string) => {
    if (at && new Date(at) <= now) items.push({ id, at, kind, childId, text })
  }

  for (const r of state.attendance) {
    if (!wanted.has(r.childId)) continue
    const key = `${r.childId}-${r.date}`
    if (r.checkInAt) add(`in-${key}`, r.checkInAt, 'attendance', r.childId, `${name(r.childId)} checked in at ${formatTime(new Date(r.checkInAt))}.`)
    if (r.checkOutAt) {
      const fee = r.overtimeFeeSen ? ` Late pick-up fee ${formatRM(r.overtimeFeeSen)}.` : ''
      add(`out-${key}`, r.checkOutAt, 'attendance', r.childId, `${name(r.childId)} checked out at ${formatTime(new Date(r.checkOutAt))}.${fee}`)
    }
  }
  for (const i of state.invoices)
    if (wanted.has(i.childId))
      add(`paid-${i.id}`, i.paidAt, 'payment', i.childId, `Payment of ${formatRM(invoiceTotal(i))} received for ${name(i.childId)}.`)
  for (const a of state.achievements)
    if (wanted.has(a.childId))
      add(a.id, a.awardedAt, 'achievement', a.childId, `${name(a.childId)} received an achievement: ${a.title}.`)
  for (const n of state.announcements) add(n.id, n.postedAt, 'announcement', null, `${n.title}: ${n.message}`)
  for (const r of state.registrations) {
    if (audience === 'parent' && !r.fromDemoParent) continue
    const child = r.details.childName
    if (audience === 'admin') add(`sent-${r.id}`, r.submittedAt, 'registration', r.childId, `Registration received for ${child}.`)
    if (r.status !== 'pending')
      add(`decided-${r.id}`, r.reviewedAt, 'registration', r.childId, `Registration for ${child} ${DECISIONS[r.status]}.`)
  }
  return items.sort((a, b) => b.at.localeCompare(a.at))
}
