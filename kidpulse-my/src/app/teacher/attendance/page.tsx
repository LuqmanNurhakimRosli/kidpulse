'use client'

import Link from 'next/link'
import { useState } from 'react'
import { AttendanceTable } from '@/components/attendance/attendance-table'
import { ClassroomSelect } from '@/components/classroom-select'
import { EmptyState, PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAppState } from '@/hooks/use-app-state'
import { useNow } from '@/hooks/use-now'
import { getDayRows } from '@/lib/domain/attendance'
import { toDateKey } from '@/lib/domain/time'

export default function TeacherAttendancePage() {
  const state = useAppState()
  const now = useNow()
  const [picked, setPicked] = useState('')

  if (!state || !now) return <PageLoading />

  const today = toDateKey(now)
  const date = picked || today
  const rows = getDayRows(state, state.activeClassroomId, date, today)

  return (
    <div className="space-y-6">
      <PageHeader title="Attendance" description="Arrivals, pick-ups and overtime for one day.">
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <Label htmlFor="attendance-date">Date</Label>
            <Input id="attendance-date" type="date" max={today} value={date} onChange={(e) => setPicked(e.target.value)} className="bg-card" />
          </div>
          <ClassroomSelect state={state} />
        </div>
      </PageHeader>
      {rows.every((r) => r.status === 'no_record') ? (
        <EmptyState>No attendance recorded for this date.</EmptyState>
      ) : (
        <AttendanceTable
          firstColumn="Child"
          rows={rows.map((r) => ({
            ...r,
            key: r.child.id,
            past: date < today,
            label: <Link href={`/teacher/children/${r.child.id}`} className="inline-flex min-h-11 items-center hover:underline">{r.child.name}</Link>,
          }))}
        />
      )}
    </div>
  )
}
