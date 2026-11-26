'use client'

import { Bell, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import { ActivityList } from '@/components/activity-list'
import { ChildAvatar } from '@/components/child-avatar'
import { PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { ChildSwitcher, parentChildren } from '@/components/parent/child-switcher'
import { StatusBadge } from '@/components/status-badge'
import { buttonVariants } from '@/components/ui/button'
import { useAppState } from '@/hooks/use-app-state'
import { useNow } from '@/hooks/use-now'
import { getActivity } from '@/lib/domain/activity'
import { getRecord, getStatus } from '@/lib/domain/attendance'
import { CATEGORY_LABELS, invoiceTotal, isOpen } from '@/lib/domain/billing'
import { pickupNotice } from '@/lib/domain/overtime'
import { formatRM, formatTime, toDateKey } from '@/lib/domain/time'
import type { AttendanceRecord, AttendanceStatus } from '@/lib/domain/types'

const NOTICE = {
  info: 'border-primary/30 bg-brand-soft text-accent-foreground',
  warning: 'border-amber bg-warning-soft text-warning',
  danger: 'border-destructive/40 bg-destructive-soft text-destructive',
}

function headline(name: string, status: AttendanceStatus) {
  if (status === 'checked_in') return `${name} is at the centre`
  if (status === 'checked_out') return `${name} has gone home`
  return status === 'absent' ? `${name} is marked absent today` : `${name} has not arrived yet`
}

function detail(status: AttendanceStatus, record: AttendanceRecord | undefined) {
  if (status === 'checked_in') return `Checked in at ${formatTime(new Date(record!.checkInAt!))}.`
  if (status === 'checked_out') {
    return `Checked in at ${formatTime(new Date(record!.checkInAt!))}, checked out at ${formatTime(new Date(record!.checkOutAt!))}.`
  }
  return status === 'absent' ? 'Tell the teacher if this is a mistake.' : 'You will see it here as soon as the teacher checks them in.'
}

export default function ParentHomePage() {
  const state = useAppState()
  const now = useNow()
  if (!state || !now) return <PageLoading />

  const { children, active } = parentChildren(state)
  const ids = children.map((c) => c.id)
  const activity = getActivity(state, ids, now)
  const unread = activity.filter((a) => !state.notificationsReadAt || a.at > state.notificationsReadAt).length
  const name = (id: string) => state.children.find((c) => c.id === id)?.name

  const actions = [
    ...state.invoices.filter((i) => ids.includes(i.childId) && isOpen(i)).map((i) => ({
      key: i.id, href: '/parent/payments',
      text: `${i.status === 'failed' ? 'Retry payment' : 'Pay'} ${formatRM(invoiceTotal(i))}: ${CATEGORY_LABELS[i.category]} for ${name(i.childId)}`,
    })),
    ...state.registrations.filter((r) => r.fromDemoParent && r.status === 'correction_requested').map((r) => ({
      key: r.id, href: `/parent/register/${r.id}`, text: `Correct the registration for ${r.details.childName}`,
    })),
  ]

  const today = toDateKey(now)
  const status = active && getStatus(state, active.id, today)
  const notice = status === 'checked_in' ? pickupNotice(now, state.centre) : null

  return (
    <div className="space-y-6">
      <PageHeader title="Parent Portal" description={state.centre.name}>
        <Link
          href="/parent/notifications"
          aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
          className={`relative ${buttonVariants({ variant: 'outline', size: 'icon' })}`}
        >
          <Bell aria-hidden />
          {unread > 0 && (
            <span aria-hidden className="absolute -top-1.5 -right-1.5 min-w-5 rounded-full bg-destructive px-1 text-center text-xs font-bold text-white">
              {unread}
            </span>
          )}
        </Link>
      </PageHeader>

      <ChildSwitcher state={state} />

      {active && status && (
        <section aria-label="Today" className="rounded-3xl bg-brand-deep p-6 text-white shadow-lift">
          <div className="flex flex-wrap items-center gap-4">
            <ChildAvatar childId={active.id} size={80} />
            <div className="min-w-0 flex-1 space-y-2">
              <h2 className="text-2xl leading-tight font-extrabold sm:text-3xl">{headline(active.name, status)}</h2>
              <StatusBadge status={status} />
            </div>
          </div>
          <p className="mt-4 text-white/85">{detail(status, getRecord(state, active.id, today))}</p>
        </section>
      )}

      {notice && (
        <div role="status" className={`rounded-2xl border-2 p-4 ${NOTICE[notice.tone]}`}>
          <p className="text-lg font-extrabold">{notice.title}</p>
          <p className="text-sm font-semibold">{notice.detail}</p>
        </div>
      )}

      <section aria-label="Needs your action" className="space-y-3">
        <h2 className="text-lg font-bold">Needs your action</h2>
        {actions.length === 0 ? (
          <p className="rounded-2xl border border-dashed bg-card p-6 text-muted-foreground">Nothing needs your attention.</p>
        ) : (
          <ul className="divide-y rounded-2xl border bg-card shadow-card">
            {actions.map((a) => (
              <li key={a.key}>
                <Link href={a.href} className="flex min-h-14 items-center justify-between gap-3 p-4 font-semibold hover:bg-brand-soft">
                  {a.text}
                  <ChevronRight aria-hidden className="size-5 shrink-0 text-primary" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Latest updates" className="space-y-3">
        <h2 className="text-lg font-bold">Latest updates</h2>
        <ActivityList items={activity.slice(0, 5)} />
      </section>
    </div>
  )
}
