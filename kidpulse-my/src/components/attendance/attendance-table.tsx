import type { ReactNode } from 'react'
import { StatusBadge } from '@/components/status-badge'
import type { DayRow } from '@/lib/domain/attendance'
import { formatRM, formatTime } from '@/lib/domain/time'

export interface AttendanceRow {
  key: string
  label: ReactNode
  status: DayRow['status']
  record: DayRow['record']
  /** The day is over, so a missing check-out is a problem rather than a child still here. */
  past: boolean
}

const time = (iso: string | null | undefined) => (iso ? formatTime(new Date(iso)) : '–')

export function AttendanceTable({ firstColumn, rows }: { firstColumn: string; rows: AttendanceRow[] }) {
  return (
    <div className="relative overflow-x-auto rounded-2xl border bg-card shadow-card">
      <table className="w-full min-w-[34rem] text-left text-sm">
        <thead className="border-b bg-muted/60">
          <tr>
            {[firstColumn, 'Status', 'Arrived', 'Left', 'Overtime'].map((h) => (
              <th key={h} scope="col" className="px-4 py-3 font-bold">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map(({ key, label, status, record, past }) => (
            <tr key={key}>
              <th scope="row" className="px-4 py-3 font-semibold">{label}</th>
              <td className="px-4 py-3">
                {status === 'no_record' ? <span className="text-muted-foreground">No record</span> : <StatusBadge status={status} />}
              </td>
              <td className="px-4 py-3 tabular-nums">{time(record?.checkInAt)}</td>
              <td className="px-4 py-3 tabular-nums">
                {past && record?.checkInAt && !record.checkOutAt
                  ? <span className="font-bold text-destructive">No check-out</span>
                  : time(record?.checkOutAt)}
              </td>
              <td className="px-4 py-3 tabular-nums">{record?.overtimeFeeSen ? formatRM(record.overtimeFeeSen) : '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
