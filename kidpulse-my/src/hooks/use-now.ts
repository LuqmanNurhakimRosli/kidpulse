'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { resolveNow, toDateKey } from '@/lib/domain/time'
import { store } from '@/lib/store/browser-store'
import { ensureDay } from '@/lib/store/seed'
import { useAppState } from './use-app-state'

const tick = (listener: () => void) => {
  const timer = setInterval(listener, 1000)
  return () => clearInterval(timer)
}
const currentSecond = () => Math.floor(Date.now() / 1000)

/** The demo clock: real time, or the simulated time chosen in the demo bar. */
export function useNow(): Date | null {
  const state = useAppState()
  const second = useSyncExternalStore<number | null>(tick, currentSecond, () => null)
  const now = second === null || !state ? null : resolveNow(new Date(second * 1000), state.clockOverride)
  const today = now ? toDateKey(now) : null

  useEffect(() => {
    if (!today) return
    const current = resolveNow(new Date(), store.getSnapshot().clockOverride)
    store.update((s) => ensureDay(s, current))
  }, [today])

  return now
}
