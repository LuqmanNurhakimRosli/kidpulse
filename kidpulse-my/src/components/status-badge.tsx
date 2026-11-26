import { STATUS_STYLES } from '@/lib/design/status'
import type { AttendanceStatus } from '@/lib/domain/types'

export function StatusBadge({ status }: { status: AttendanceStatus }) {
  const { label, bg, fg } = STATUS_STYLES[status]
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap"
      style={{ backgroundColor: bg, color: fg }}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  )
}
