'use client'

import { ArrowLeft, TriangleAlert } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { AttendanceTable } from '@/components/attendance/attendance-table'
import { ChildAvatar } from '@/components/child-avatar'
import { IncidentList } from '@/components/incident-list'
import { EmptyState, PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { StatusBadge } from '@/components/status-badge'
import { useAppState } from '@/hooks/use-app-state'
import { useNow } from '@/hooks/use-now'
import { getHistory, getStatus } from '@/lib/domain/attendance'
import { formatLongDate, fromDateKey, toDateKey } from '@/lib/domain/time'

const back = (
  <Link href="/teacher/children" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary">
    <ArrowLeft aria-hidden className="size-4" /> All child profiles
  </Link>
)

export default function ChildProfilePage() {
  const { childId } = useParams<{ childId: string }>()
  const state = useAppState()
  const now = useNow()

  if (!state || !now) return <PageLoading />

  const child = state.children.find((c) => c.id === childId)
  if (!child) {
    return (
      <div className="space-y-4">
        {back}
        <PageHeader title="Child not found" description="This profile is not part of the sample data." />
      </div>
    )
  }

  const today = toDateKey(now)
  const room = state.classrooms.find((c) => c.id === child.classroomId)
  const history = getHistory(state, child.id)

  return (
    <div className="space-y-6">
      {back}
      <div className="flex flex-wrap items-center gap-4">
        <ChildAvatar childId={child.id} size={96} />
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight">{child.name}</h1>
          <p className="text-muted-foreground">{room?.name} classroom</p>
          <StatusBadge status={getStatus(state, child.id, today)} />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <section className={`space-y-2 rounded-2xl border p-5 ${child.allergies.length ? 'border-destructive/30 bg-destructive-soft' : 'bg-card'}`}>
          <h2 className="flex items-center gap-2 font-bold">
            {child.allergies.length > 0 && <TriangleAlert aria-hidden className="size-4 text-destructive" />}
            Allergies
          </h2>
          <p className="text-lg font-semibold">{child.allergies.join(', ') || 'None recorded'}</p>
        </section>
        <section className="space-y-2 rounded-2xl border bg-card p-5">
          <h2 className="font-bold">Care notes</h2>
          <p>{child.careNotes}</p>
        </section>
        <section className="space-y-2 rounded-2xl border bg-card p-5">
          <h2 className="font-bold">Emergency contact</h2>
          <p>{child.guardianName}</p>
          <a href={`tel:${child.guardianPhone}`} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
            {child.guardianPhone}
          </a>
        </section>
      </div>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Incidents</h2>
        <IncidentList incidents={state.incidents.filter((i) => i.childId === child.id)} childList={state.children} />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold">Attendance history</h2>
        {history.length === 0 ? (
          <EmptyState>No attendance recorded yet.</EmptyState>
        ) : (
          <AttendanceTable
            firstColumn="Date"
            rows={history.map((record) => ({
              key: record.date,
              label: formatLongDate(fromDateKey(record.date)),
              status: getStatus(state, child.id, record.date),
              record,
              past: record.date < today,
            }))}
          />
        )}
      </section>
    </div>
  )
}
