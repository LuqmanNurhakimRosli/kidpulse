'use client'

import { useState } from 'react'
import { ChildAvatar } from '@/components/child-avatar'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { useAppState } from '@/hooks/use-app-state'
import { useNow } from '@/hooks/use-now'
import { attendanceErrorMessage, checkIn, checkOut, type AttendanceResult } from '@/lib/domain/attendance'
import { calculateOvertime, describeOvertime } from '@/lib/domain/overtime'
import { formatTime, resolveNow } from '@/lib/domain/time'
import type { Child } from '@/lib/domain/types'
import { store } from '@/lib/store/browser-store'

export type AttendanceMode = 'in' | 'out'
export type AttendanceSuccess = Extract<AttendanceResult, { ok: true }>

interface Props {
  childId: string | null
  mode: AttendanceMode
  onClose: () => void
  onDone: (result: AttendanceSuccess, child: Child) => void
  /** Larger controls for the shared tablet. */
  kiosk?: boolean
}

function ConfirmBody({ child, mode, kiosk, onClose, onDone }: Omit<Props, 'childId'> & { child: Child }) {
  const state = useAppState()
  const now = useNow()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  if (!state || !now) return null
  const verb = mode === 'in' ? 'check-in' : 'check-out'

  const confirm = () => {
    setBusy(true)
    const result = store.transact((s) => {
      const at = resolveNow(new Date(), s.clockOverride)
      return mode === 'in' ? checkIn(s, child.id, at) : checkOut(s, child.id, at)
    })
    if (!result.ok) return setError(attendanceErrorMessage(result.error, child.name))
    onDone(result, child)
    onClose()
  }

  return (
    <>
      <DialogHeader className="items-center text-center">
        <ChildAvatar childId={child.id} size={88} />
        <DialogTitle className="text-xl font-extrabold">{mode === 'in' ? 'Check in' : 'Check out'} {child.name}?</DialogTitle>
        <DialogDescription className="text-base">Time: {formatTime(now)}</DialogDescription>
      </DialogHeader>
      {mode === 'out' && (
        <p className="rounded-xl bg-brand-soft p-3 text-center text-sm font-semibold text-accent-foreground">
          {describeOvertime(calculateOvertime(now, state.centre), state.centre)}
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-xl bg-destructive-soft p-3 text-center text-sm font-semibold text-destructive">{error}</p>
      )}
      <DialogFooter>
        <Button variant="outline" className={kiosk ? 'h-16 text-lg' : ''} onClick={onClose}>Cancel</Button>
        <Button className={kiosk ? 'h-16 text-lg' : ''} disabled={busy} onClick={confirm}>Confirm {verb}</Button>
      </DialogFooter>
    </>
  )
}

export function ConfirmAttendanceDialog({ childId, ...props }: Props) {
  const child = useAppState()?.children.find((c) => c.id === childId)
  return (
    <Dialog open={Boolean(child)} onOpenChange={(open) => { if (!open) props.onClose() }}>
      <DialogContent showCloseButton={!props.kiosk}>
        {child && <ConfirmBody key={`${child.id}-${props.mode}`} child={child} {...props} />}
      </DialogContent>
    </Dialog>
  )
}
