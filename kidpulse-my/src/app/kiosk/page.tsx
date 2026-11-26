'use client'

import { ArrowLeft, CircleCheckBig, LogIn, LogOut, ScanLine } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import {
  ConfirmAttendanceDialog, type AttendanceMode,
} from '@/components/attendance/confirm-attendance-dialog'
import { QrScanDialog } from '@/components/attendance/qr-scan-dialog'
import { Brand } from '@/components/brand'
import { ChildAvatar } from '@/components/child-avatar'
import { DemoBar } from '@/components/demo-bar'
import { PageLoading } from '@/components/page-loading'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { useAppState } from '@/hooks/use-app-state'
import { useNow } from '@/hooks/use-now'
import { getStatus } from '@/lib/domain/attendance'
import { calculateOvertime, describeOvertime } from '@/lib/domain/overtime'
import { formatLongDate, formatTime, toDateKey } from '@/lib/domain/time'
import type { AttendanceRecord } from '@/lib/domain/types'

const SUCCESS_MS = 6_000
const IDLE_MS = 30_000

type Screen =
  | { name: 'home' }
  | { name: 'choose'; mode: AttendanceMode }
  | { name: 'success'; mode: AttendanceMode; childName: string; record: AttendanceRecord }

export default function KioskPage() {
  const state = useAppState()
  const now = useNow()
  const [screen, setScreen] = useState<Screen>({ name: 'home' })
  const [pending, setPending] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)

  const goHome = () => {
    setScreen({ name: 'home' })
    setPending(null)
    setScanning(false)
  }

  // A shared tablet must not stay on one family's screen.
  useEffect(() => {
    if (screen.name === 'home') return
    const wait = screen.name === 'success' ? SUCCESS_MS : IDLE_MS
    let timer = setTimeout(goHome, wait)
    const restart = () => {
      if (screen.name === 'success') return
      clearTimeout(timer)
      timer = setTimeout(goHome, wait)
    }
    window.addEventListener('pointerdown', restart, true)
    window.addEventListener('keydown', restart, true)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('pointerdown', restart, true)
      window.removeEventListener('keydown', restart, true)
    }
  }, [screen])

  const room = state?.classrooms.find((c) => c.id === state.activeClassroomId)
  const roster = state?.children.filter((c) => c.classroomId === state.activeClassroomId) ?? []
  const mode = screen.name === 'choose' ? screen.mode : 'in'

  return (
    <div className="flex min-h-dvh flex-col">
      <DemoBar />
      <header className="flex flex-wrap items-center justify-between gap-3 bg-brand-deep px-6 py-4 text-white">
        <Brand inverted />
        <h1 className="text-base font-bold text-white/85">Attendance Kiosk</h1>
        <Link href="/" className="inline-flex min-h-11 items-center text-sm font-semibold text-white/85 underline underline-offset-4">
          Exit kiosk
        </Link>
      </header>

      {!state || !now ? (
        <main className="p-6"><PageLoading /></main>
      ) : screen.name === 'home' ? (
        <main className="flex flex-1 flex-col">
          <section className="flex flex-1 flex-col items-center justify-center gap-3 bg-brand-deep px-6 pb-10 text-center text-white">
            <p className="text-[clamp(4rem,17vw,11rem)] leading-none font-extrabold tracking-tighter tabular-nums">{formatTime(now)}</p>
            <p className="text-xl sm:text-2xl">{formatLongDate(now)}</p>
            <p className="text-base text-white/80">
              <span>{state.centre.name}</span>, <span>{room?.name} classroom</span>
            </p>
            {state.clockOverride && (
              <p className="rounded-full bg-amber px-3 py-1 text-sm font-bold text-foreground">Simulated time</p>
            )}
          </section>
          <div className="grid gap-4 p-6 sm:grid-cols-2">
            <Button size="kiosk" onClick={() => setScreen({ name: 'choose', mode: 'in' })}>
              <LogIn aria-hidden /> Check In
            </Button>
            <Button size="kiosk" variant="secondary" onClick={() => setScreen({ name: 'choose', mode: 'out' })}>
              <LogOut aria-hidden /> Check Out
            </Button>
          </div>
        </main>
      ) : screen.name === 'choose' ? (
        <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="outline" size="lg" className="h-16" onClick={goHome}><ArrowLeft aria-hidden /> Back</Button>
            <h2 className="text-2xl font-extrabold">Who is checking {screen.mode}?</h2>
            <Button size="lg" className="h-16" onClick={() => setScanning(true)}><ScanLine aria-hidden /> Scan QR code</Button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {roster.map((child) => {
              const status = getStatus(state, child.id, toDateKey(now))
              const eligible = screen.mode === 'in' ? status === 'scheduled' || status === 'absent' : status === 'checked_in'
              return (
                <button
                  key={child.id}
                  type="button"
                  disabled={!eligible}
                  onClick={() => setPending(child.id)}
                  className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-2xl border bg-card p-4 shadow-card transition-transform duration-150 ease-out enabled:active:scale-[0.97] disabled:bg-muted disabled:shadow-none disabled:[&>svg]:opacity-45 disabled:[&>svg]:grayscale"
                >
                  <ChildAvatar childId={child.id} size={72} />
                  <span className="text-lg font-bold">{child.name}</span>
                  <StatusBadge status={status} />
                </button>
              )
            })}
          </div>
        </main>
      ) : (
        <main className="flex flex-1 flex-col items-center justify-center gap-5 p-6 text-center" role="status">
          <CircleCheckBig aria-hidden className="size-24 text-success animate-in zoom-in-50 duration-300" />
          <h2 className="text-4xl font-extrabold">{screen.childName} is checked {screen.mode}</h2>
          <p className="text-2xl text-muted-foreground">
            {formatTime(new Date((screen.mode === 'in' ? screen.record.checkInAt : screen.record.checkOutAt)!))}
          </p>
          {screen.mode === 'out' && (
            <p className="max-w-xl rounded-2xl bg-brand-soft px-5 py-3 text-lg font-semibold text-accent-foreground">
              {describeOvertime(calculateOvertime(new Date(screen.record.checkOutAt!), state.centre), state.centre)}
            </p>
          )}
          <Button size="kiosk" className="min-w-56" onClick={goHome}>Done</Button>
        </main>
      )}

      <QrScanDialog open={scanning} mode={mode} onClose={() => setScanning(false)} onScan={setPending} />
      <ConfirmAttendanceDialog
        childId={pending}
        mode={mode}
        onClose={() => setPending(null)}
        onDone={(result, child) => setScreen({ name: 'success', mode, childName: child.name, record: result.record })}
      />
    </div>
  )
}
