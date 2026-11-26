import Link from 'next/link'
import { ChildAvatar } from '@/components/child-avatar'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { STATUS_STYLES } from '@/lib/design/status'
import { formatRM, formatTime } from '@/lib/domain/time'
import type { AttendanceRecord, AttendanceStatus, Child } from '@/lib/domain/types'

function timeLine(status: AttendanceStatus, record: AttendanceRecord | undefined): string {
  if (status === 'absent') return 'Marked absent'
  if (status === 'checked_out') {
    const fee = record!.overtimeFeeSen ? `, overtime ${formatRM(record!.overtimeFeeSen)}` : ''
    return `Left at ${formatTime(new Date(record!.checkOutAt!))}${fee}`
  }
  return status === 'checked_in' ? `Arrived at ${formatTime(new Date(record!.checkInAt!))}` : 'Not arrived yet'
}

interface ChildCardProps {
  child: Child
  status: AttendanceStatus
  record: AttendanceRecord | undefined
  onCheckIn: () => void
  onCheckOut: () => void
  onAbsent: () => void
}

export function ChildCard({ child, status, record, onCheckIn, onCheckOut, onAbsent }: ChildCardProps) {
  return (
    <article
      data-testid={`child-card-${child.id}`}
      className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-card"
    >
      <div className="flex items-center gap-3">
        <span className="rounded-full p-0.5 ring-2" style={{ '--tw-ring-color': STATUS_STYLES[status].fg } as React.CSSProperties}>
          <ChildAvatar childId={child.id} size={52} />
        </span>
        <div className="min-w-0 space-y-1">
          <h3 className="truncate text-base font-bold">
            <Link href={`/teacher/children/${child.id}`} className="inline-flex min-h-6 items-center hover:text-primary hover:underline">{child.name}</Link>
          </h3>
          <StatusBadge status={status} />
        </div>
      </div>
      <p className="text-sm text-muted-foreground">{timeLine(status, record)}</p>
      <div className="mt-auto flex min-h-11 gap-2">
        {(status === 'scheduled' || status === 'absent') && (
          <Button className="flex-1" aria-label={`Check in ${child.name}`} onClick={onCheckIn}>Check in</Button>
        )}
        {status === 'scheduled' && (
          <Button variant="outline" aria-label={`Mark ${child.name} absent`} onClick={onAbsent}>Absent</Button>
        )}
        {status === 'checked_in' && (
          <Button variant="secondary" className="flex-1" aria-label={`Check out ${child.name}`} onClick={onCheckOut}>Check out</Button>
        )}
        {status === 'checked_out' && (
          <p className="flex flex-1 items-center text-sm font-semibold text-primary">Done for today</p>
        )}
      </div>
    </article>
  )
}
