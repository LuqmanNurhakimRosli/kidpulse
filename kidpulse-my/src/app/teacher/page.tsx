'use client'

import { ScanLine } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ChildCard } from '@/components/attendance/child-card'
import {
  ConfirmAttendanceDialog, type AttendanceMode, type AttendanceSuccess,
} from '@/components/attendance/confirm-attendance-dialog'
import { QrScanDialog } from '@/components/attendance/qr-scan-dialog'
import { PageLoading } from '@/components/page-loading'
import { PresenceStrip, STATUS_ORDER } from '@/components/presence-strip'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAppState } from '@/hooks/use-app-state'
import { useNow } from '@/hooks/use-now'
import { STATUS_STYLES } from '@/lib/design/status'
import {
  attendanceErrorMessage, countByStatus, getRecord, getStatus, markAbsent, undoAttendance,
} from '@/lib/domain/attendance'
import { formatLongDate, greeting, toDateKey } from '@/lib/domain/time'
import type { AttendanceStatus, Child } from '@/lib/domain/types'
import { store } from '@/lib/store/browser-store'

type Filter = AttendanceStatus | 'all'
const TABS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...STATUS_ORDER.map((s) => ({ value: s, label: STATUS_STYLES[s].label })),
]

function announce(message: string, change: AttendanceSuccess) {
  toast.success(message, {
    action: {
      label: 'Undo',
      onClick: () => {
        const before = store.getSnapshot()
        store.update((s) => undoAttendance(s, change))
        if (store.getSnapshot() === before) toast.error('This record has changed since, so nothing was undone.')
      },
    },
  })
}

export default function TeacherPage() {
  const state = useAppState()
  const now = useNow()
  const [filter, setFilter] = useState<Filter>('all')
  const [pending, setPending] = useState<{ childId: string; mode: AttendanceMode } | null>(null)

  const [scanMode, setScanMode] = useState<AttendanceMode | null>(null)

  if (!state || !now) return <PageLoading />

  const today = toDateKey(now)
  const rooms = state.classrooms.map((c) => ({ value: c.id, label: c.name }))
  const roster = state.children.filter((c) => c.classroomId === state.activeClassroomId)
  const counts = countByStatus(state, roster.map((c) => c.id), today)
  const visible = roster.filter((c) => filter === 'all' || getStatus(state, c.id, today) === filter)

  const absent = (child: Child) => {
    const result = store.transact((s) => markAbsent(s, child.id, today))
    if (result.ok) announce(`${child.name} marked absent`, result)
    else toast.error(attendanceErrorMessage(result.error, child.name))
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">My Classroom</h1>
          <p className="mt-1 text-muted-foreground">{greeting(now)}, Teacher. It is {formatLongDate(now)}.</p>
        </div>
        <Select
          items={rooms}
          value={state.activeClassroomId}
          onValueChange={(id) => store.update((s) => ({ ...s, activeClassroomId: id as string }))}
        >
          <SelectTrigger aria-label="Classroom" className="min-w-44 bg-card font-semibold"><SelectValue /></SelectTrigger>
          <SelectContent alignItemWithTrigger={false}>
            {rooms.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <section aria-label="Attendance today" className="space-y-4 rounded-3xl border bg-card p-5 shadow-card">
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {STATUS_ORDER.map((status) => (
            <div key={status} data-testid={`stat-${status}`} className="flex flex-col-reverse">
              <dt className="text-sm font-semibold" style={{ color: STATUS_STYLES[status].fg }}>{STATUS_STYLES[status].label}</dt>
              <dd className="text-4xl font-extrabold tabular-nums">{counts[status]}</dd>
            </div>
          ))}
        </dl>
        <PresenceStrip counts={counts} />
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button size="lg" onClick={() => setScanMode('in')}><ScanLine aria-hidden /> Scan check-in</Button>
          <Button size="lg" variant="secondary" onClick={() => setScanMode('out')}><ScanLine aria-hidden /> Scan check-out</Button>
        </div>
      </section>

      <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
        <div className="max-w-full overflow-x-auto">
          <TabsList aria-label="Filter by status">
            {TABS.map((t) => <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>)}
          </TabsList>
        </div>
        <TabsContent value={filter} className="pt-2">
          {visible.length === 0 ? (
            <p className="rounded-2xl border border-dashed bg-card p-8 text-center text-muted-foreground">
              No children are {TABS.find((t) => t.value === filter)!.label.toLowerCase()}.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {visible.map((child) => (
                <ChildCard
                  key={child.id}
                  child={child}
                  status={getStatus(state, child.id, today)}
                  record={getRecord(state, child.id, today)}
                  onCheckIn={() => setPending({ childId: child.id, mode: 'in' })}
                  onCheckOut={() => setPending({ childId: child.id, mode: 'out' })}
                  onAbsent={() => absent(child)}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <QrScanDialog
        open={scanMode !== null}
        mode={scanMode ?? 'in'}
        onClose={() => setScanMode(null)}
        onScan={(childId) => setPending({ childId, mode: scanMode ?? 'in' })}
      />
      <ConfirmAttendanceDialog
        childId={pending?.childId ?? null}
        mode={pending?.mode ?? 'in'}
        onClose={() => setPending(null)}
        onDone={(result, child) => announce(`${child.name} checked ${pending?.mode === 'out' ? 'out' : 'in'}`, result)}
      />
    </div>
  )
}
