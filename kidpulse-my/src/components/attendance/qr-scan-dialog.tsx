'use client'

import { useState } from 'react'
import { ChildAvatar } from '@/components/child-avatar'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { useAppState } from '@/hooks/use-app-state'
import { attendanceErrorMessage, checkIn, checkOut } from '@/lib/domain/attendance'
import { resolveNow } from '@/lib/domain/time'
import { store } from '@/lib/store/browser-store'
import type { AttendanceMode } from './confirm-attendance-dialog'

interface Props {
  open: boolean
  mode: AttendanceMode
  onClose: () => void
  onScan: (childId: string) => void
}

/** A drawing that looks like a QR code. It encodes nothing. */
function QrFrame() {
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
      <rect width="7" height="7" rx="1.5" />
      <rect x="1" y="1" width="5" height="5" rx="1" fill="#fff" />
      <rect x="2" y="2" width="3" height="3" rx="0.5" />
    </g>
  )
  const cells = Array.from({ length: 21 * 21 }, (_, i) => [i % 21, Math.floor(i / 21)])
    .filter(([x, y]) => !((x < 8 && (y < 8 || y > 12)) || (x > 12 && y < 8)) && (x * 7 + y * 11 + x * y) % 3 === 0)
  return (
    <div className="relative mx-auto w-40 overflow-hidden rounded-2xl border-4 border-primary bg-white p-3">
      <svg aria-hidden viewBox="0 0 21 21" className="w-full fill-brand-deep">
        {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}
        {[finder(0, 0), finder(14, 0), finder(0, 14)]}
      </svg>
      <span aria-hidden className="scan-line absolute inset-x-2 top-2 h-0.5 rounded-full bg-teal" />
    </div>
  )
}

function ScanBody({ mode, onClose, onScan }: Omit<Props, 'open'>) {
  const state = useAppState()
  const [error, setError] = useState<string | null>(null)
  if (!state) return null
  const roster = state.children.filter((c) => c.classroomId === state.activeClassroomId)

  const scan = (childId: string) => {
    // Try the action without saving it, so a bad scan is refused before the confirm step.
    const current = store.getSnapshot()
    const at = resolveNow(new Date(), current.clockOverride)
    const result = (mode === 'in' ? checkIn : checkOut)(current, childId, at)
    if (!result.ok) {
      const name = current.children.find((c) => c.id === childId)?.name ?? ''
      return setError(attendanceErrorMessage(result.error, name))
    }
    onScan(childId)
    onClose()
  }

  return (
    <>
      <DialogHeader className="items-center text-center">
        <DialogTitle className="text-xl font-extrabold">Scan to check {mode}</DialogTitle>
        <DialogDescription>Simulated scanner. No camera is used.</DialogDescription>
      </DialogHeader>
      <QrFrame />
      {error && (
        <p role="alert" className="rounded-xl bg-destructive-soft p-3 text-center text-sm font-semibold text-destructive">{error}</p>
      )}
      <p className="text-sm font-semibold">Tap a sample badge</p>
      <div className="grid max-h-60 grid-cols-3 gap-2 overflow-y-auto p-0.5">
        {roster.map((child) => (
          <button
            key={child.id}
            type="button"
            aria-label={`Scan ${child.name}'s badge`}
            onClick={() => scan(child.id)}
            className="flex min-h-20 flex-col items-center justify-center gap-1 rounded-xl border bg-card p-2 text-xs font-semibold transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-ring"
          >
            <ChildAvatar childId={child.id} size={36} />
            {child.name}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => scan('unknown-badge')}
        className="min-h-11 rounded-lg text-sm font-semibold text-muted-foreground underline underline-offset-4"
      >
        Scan unknown badge
      </button>
    </>
  )
}

export function QrScanDialog({ open, ...props }: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next) props.onClose() }}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-md">
        <ScanBody key={props.mode} {...props} />
      </DialogContent>
    </Dialog>
  )
}
