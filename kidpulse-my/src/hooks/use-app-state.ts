'use client'

import { useSyncExternalStore } from 'react'
import type { AppState } from '@/lib/domain/types'
import { store } from '@/lib/store/browser-store'

/** `null` on the server and during hydration: show a loading skeleton then. */
export function useAppState(): AppState | null {
  return useSyncExternalStore<AppState | null>(store.subscribe, store.getSnapshot, () => null)
}
