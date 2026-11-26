'use client'

import Link from 'next/link'
import { ActivityList } from '@/components/activity-list'
import { PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { PresenceStrip } from '@/components/presence-strip'
import { useAppState } from '@/hooks/use-app-state'
import { useNow } from '@/hooks/use-now'
import { getActivity } from '@/lib/domain/activity'
import { countByStatus, getStatus } from '@/lib/domain/attendance'
import { invoiceTotal, outstandingSen } from '@/lib/domain/billing'
import { formatLongDate, formatRM, toDateKey } from '@/lib/domain/time'

export default function AdminOverviewPage() {
  const state = useAppState()
  const now = useNow()
  if (!state || !now) return <PageLoading />

  const today = toDateKey(now)
  const ids = state.children.map((c) => c.id)
  const counts = countByStatus(state, ids, today)
  const name = (id: string) => state.children.find((c) => c.id === id)?.name
  const notIn = state.children.filter((c) => getStatus(state, c.id, today) === 'scheduled')
  const pendingRegistrations = state.registrations.filter((r) => r.status === 'pending')
  const overtimeCases = state.attendance.filter((r) => r.overtimeFeeSen > 0 && r.date.startsWith(today.slice(0, 7)))
  const unclosed = state.attendance.filter((r) => r.date < today && r.checkInAt && !r.checkOutAt)

  const metrics = [
    { id: 'not_checked_in', label: 'Not checked in', value: notIn.length, href: '/admin/attendance' },
    { id: 'registrations', label: 'Pending registrations', value: pendingRegistrations.length, href: '/admin/registrations' },
    { id: 'outstanding', label: 'Outstanding fees', value: formatRM(outstandingSen(state.invoices)), href: '/admin/billing' },
    { id: 'overtime', label: 'Late pick-ups this month', value: overtimeCases.length, href: '/admin/attendance' },
  ]

  const attention = [
    ...pendingRegistrations.map((r) => ({
      key: r.id, href: `/admin/registrations/${r.id}`, text: `Review the registration for ${r.details.childName}`,
    })),
    ...state.invoices.filter((i) => i.status === 'failed' || i.status === 'pending').map((i) => ({
      key: i.id, href: '/admin/billing',
      text: `${name(i.childId)}: payment of ${formatRM(invoiceTotal(i))} ${i.status === 'failed' ? 'failed' : 'is pending'}`,
    })),
    ...unclosed.map((r) => ({
      key: `${r.childId}-${r.date}`, href: '/admin/attendance', text: `${name(r.childId)} has no check-out on ${r.date}`,
    })),
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Overview" description={`${state.centre.name}, ${formatLongDate(now)}`} />

      <section aria-label="Children at the centre" className="grid gap-6 rounded-3xl border bg-card p-5 shadow-card md:grid-cols-[14rem_1fr] md:p-6">
        <div data-testid="stat-present" className="rounded-2xl bg-brand-deep p-5 text-white">
          <p className="text-6xl font-extrabold tabular-nums">{counts.checked_in}</p>
          <p className="font-semibold">present now</p>
          <p className="mt-1 text-sm text-white/75">of {ids.length} enrolled</p>
        </div>
        <ul className="space-y-4 self-center">
          {state.classrooms.map((room) => {
            const roomCounts = countByStatus(state, state.children.filter((c) => c.classroomId === room.id).map((c) => c.id), today)
            return (
              <li key={room.id} className="space-y-1.5">
                <p className="flex flex-wrap justify-between gap-x-3 text-sm">
                  <strong>{room.name}</strong>
                  <span className="text-muted-foreground">
                    {roomCounts.checked_in} in, {roomCounts.scheduled} expected, {roomCounts.checked_out} left, {roomCounts.absent} absent
                  </span>
                </p>
                <PresenceStrip counts={roomCounts} />
              </li>
            )
          })}
        </ul>
      </section>

      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border xl:grid-cols-4">
        {metrics.map((m) => (
          <li key={m.id} className="bg-card">
            <Link href={m.href} data-testid={`stat-${m.id}`} className="flex h-full min-h-24 flex-col justify-center p-4 transition-colors hover:bg-brand-soft">
              <span className="text-2xl font-extrabold tabular-nums sm:text-3xl">{m.value}</span>
              <span className="text-sm font-semibold text-muted-foreground">{m.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid items-start gap-6 xl:grid-cols-2">
        <div className="space-y-6">
          <section aria-label="Needs attention" className="space-y-3">
            <h2 className="text-lg font-bold">Needs attention</h2>
            {attention.length === 0 ? (
              <p className="rounded-2xl border border-dashed bg-card p-6 text-muted-foreground">Nothing is waiting for you.</p>
            ) : (
              <ul className="divide-y rounded-2xl border bg-card shadow-card">
                {attention.map((item) => (
                  <li key={item.key}>
                    <Link href={item.href} className="flex min-h-14 items-center gap-3 p-4 font-semibold hover:bg-brand-soft">
                      <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-amber" />
                      {item.text}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section aria-label="Not checked in" className="space-y-3">
            <h2 className="text-lg font-bold">Not checked in yet</h2>
            <p className="rounded-2xl border bg-card p-4">
              {notIn.length ? notIn.map((c) => c.name).join(', ') : 'Every expected child has arrived.'}
            </p>
          </section>
        </div>
        <section aria-label="Recent activity" className="space-y-3">
          <h2 className="text-lg font-bold">Recent activity</h2>
          <ActivityList items={getActivity(state, ids, now, 'admin').slice(0, 8)} />
        </section>
      </div>
    </div>
  )
}
