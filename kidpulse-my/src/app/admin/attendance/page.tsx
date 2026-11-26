'use client'

import { useState } from 'react'
import { AttendanceTable } from '@/components/attendance/attendance-table'
import { EmptyState, PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { STATUS_ORDER } from '@/components/presence-strip'
import { SimpleSelect } from '@/components/simple-select'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAppState } from '@/hooks/use-app-state'
import { useNow } from '@/hooks/use-now'
import { STATUS_STYLES } from '@/lib/design/status'
import { getDayRows } from '@/lib/domain/attendance'
import { toDateKey } from '@/lib/domain/time'

export default function AdminAttendancePage() {
  const state = useAppState()
  const now = useNow()
  const [picked, setPicked] = useState('')
  const [room, setRoom] = useState('all')
  if (!state || !now) return <PageLoading />

  const today = toDateKey(now)
  const date = picked || today
  const rows = state.classrooms
    .filter((c) => room === 'all' || c.id === room)
    .flatMap((c) => getDayRows(state, c.id, date, today).map((row) => ({ ...row, roomName: c.name })))

  return (
    <div className="space-y-6">
      <PageHeader title="Attendance" description="Every classroom's arrivals, pick-ups and late fees.">
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <Label htmlFor="admin-attendance-date">Date</Label>
            <Input id="admin-attendance-date" type="date" max={today} value={date} onChange={(e) => setPicked(e.target.value)} className="bg-card" />
          </div>
          <SimpleSelect
            label="Classroom"
            value={room}
            options={[{ value: 'all', label: 'All classrooms' }, ...state.classrooms.map((c) => ({ value: c.id, label: c.name }))]}
            onChange={setRoom}
          />
        </div>
      </PageHeader>
      <dl className="flex flex-wrap gap-x-8 gap-y-3 rounded-2xl border bg-card p-5 shadow-card">
        {STATUS_ORDER.map((status) => (
          <div key={status} data-testid={`count-${status}`} className="flex flex-col-reverse">
            <dt className="text-sm font-semibold" style={{ color: STATUS_STYLES[status].fg }}>{STATUS_STYLES[status].label}</dt>
            <dd className="text-3xl font-extrabold tabular-nums">{rows.filter((r) => r.status === status).length}</dd>
          </div>
        ))}
      </dl>
      {rows.every((r) => r.status === 'no_record') ? (
        <EmptyState>No attendance recorded for this date.</EmptyState>
      ) : (
        <AttendanceTable
          firstColumn="Child"
          rows={rows.map((r) => ({
            ...r,
            key: r.child.id,
            past: date < today,
            label: (
              <>
                <span className="block">{r.child.name}</span>
                <span className="block text-xs font-normal text-muted-foreground">{r.roomName}</span>
              </>
            ),
          }))}
        />
      )}
    </div>
  )
}
