'use client'

import { useState } from 'react'
import { ChildAvatar } from '@/components/child-avatar'
import { QrFrame } from '@/components/qr-frame'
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
      <QrFrame scanning />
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
