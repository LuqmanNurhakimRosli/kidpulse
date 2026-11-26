'use client'

import { AttendanceTable } from '@/components/attendance/attendance-table'
import { EmptyState, PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { ChildSwitcher, parentChildren } from '@/components/parent/child-switcher'
import { useAppState } from '@/hooks/use-app-state'
import { useNow } from '@/hooks/use-now'
import { getHistory, getStatus } from '@/lib/domain/attendance'
import { formatRM, formatShortDate, formatTime, fromDateKey, toDateKey } from '@/lib/domain/time'

export default function ParentAttendancePage() {
  const state = useAppState()
  const now = useNow()
  if (!state || !now) return <PageLoading />

  const { active } = parentChildren(state)
  const history = active ? getHistory(state, active.id) : []
  const today = toDateKey(now)
  const { closingTime, graceMinutes, blockMinutes, ratePerBlockSen } = state.centre
  const [hours, minutes] = closingTime.split(':').map(Number)

  return (
    <div className="space-y-6">
      <PageHeader title="Attendance" description="Check-in and check-out times." />
      <ChildSwitcher state={state} />
      {!active || history.length === 0 ? (
        <EmptyState>No attendance recorded yet.</EmptyState>
      ) : (
        <AttendanceTable
          firstColumn="Date"
          rows={history.map((record) => ({
            key: record.date,
            label: formatShortDate(fromDateKey(record.date)),
            status: getStatus(state, active.id, record.date),
            record,
            past: record.date < today,
          }))}
        />
      )}
      <p className="rounded-2xl bg-brand-soft p-4 text-sm text-accent-foreground">
        <strong>How late fees work.</strong> The centre closes at {formatTime(new Date(2000, 0, 1, hours, minutes))}. After
        a {graceMinutes}-minute grace period, each started block of {blockMinutes} minutes costs {formatRM(ratePerBlockSen)}.
      </p>
    </div>
  )
}
