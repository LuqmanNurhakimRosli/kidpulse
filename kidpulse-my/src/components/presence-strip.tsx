import { STATUS_STYLES } from '@/lib/design/status'
import type { AttendanceStatus } from '@/lib/domain/types'

export const STATUS_ORDER: AttendanceStatus[] = ['checked_in', 'scheduled', 'checked_out', 'absent']

/**
 * One segment per child, grouped by status: the shape of the room at a glance.
 * Decorative: the counts are always written out beside it.
 */
export function PresenceStrip({ counts, tall = false }: { counts: Record<AttendanceStatus, number>; tall?: boolean }) {
  return (
    <div aria-hidden className={`flex gap-1 ${tall ? 'h-5' : 'h-3'}`}>
      {STATUS_ORDER.flatMap((status) =>
        Array.from({ length: counts[status] }, (_, i) => (
          <span
            key={`${status}-${i}`}
            className="min-w-1 flex-1 rounded-full transition-colors duration-300"
            style={status === 'checked_in'
              ? { backgroundColor: '#16A085' }
              : { backgroundColor: STATUS_STYLES[status].bg, boxShadow: `inset 0 0 0 1.5px ${STATUS_STYLES[status].fg}` }}
          />
        )),
      )}
    </div>
  )
}
