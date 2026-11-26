import type { AttendanceStatus } from '@/lib/domain/types'

export const STATUS_STYLES: Record<AttendanceStatus, { label: string; bg: string; fg: string }> = {
  checked_in: { label: 'Checked in', bg: '#E3F5F0', fg: '#0F6B58' },
  scheduled: { label: 'Scheduled', bg: '#FEF3DC', fg: '#855500' },
  checked_out: { label: 'Checked out', bg: '#E8F2FF', fg: '#245B9E' },
  absent: { label: 'Absent', bg: '#FCEBEB', fg: '#A83232' },
}
