import type { AppState } from '@/lib/domain/types'

export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

export interface Store {
  getSnapshot(): AppState
  subscribe(listener: () => void): () => void
  update(change: (s: AppState) => AppState): void
  transact<R extends { ok: true; state: AppState } | { ok: false }>(change: (s: AppState) => R): R
  reset(): void
}

const LISTS = [
  'classrooms', 'children', 'attendance', 'incidents', 'invoices', 'registrations', 'achievements',
  'announcements', 'parentChildIds', 'seededDates',
] as const

function parse(raw: string | null): AppState | null {
  if (raw === null) return null
  try {
    const value = JSON.parse(raw)
    const valid = value?.version === 2 && value.centre && LISTS.every((key) => Array.isArray(value[key]))
    return valid ? (value as AppState) : null
  } catch {
    return null
  }
}

/**
 * Shared app state saved to `storage`. Every read compares the stored text, so a
 * change made in another tab is picked up before the next write.
 */
export function createStore(storage: StorageLike | null, seed: () => AppState, key = 'kidpulse-my/v1'): Store {
  let state: AppState | undefined
  let seenRaw: string | null = null
  const listeners = new Set<() => void>()
  const notify = () => listeners.forEach((listener) => listener())

  const read = () => {
    try {
      return storage?.getItem(key) ?? null
    } catch {
      return null
    }
  }

  const save = (next: AppState) => {
    state = next
    try {
      if (!storage) return
      const text = JSON.stringify(next)
      storage.setItem(key, text)
      seenRaw = text
    } catch {
      // Blocked or full storage: keep serving the in-memory state.
    }
  }

  const getSnapshot = (): AppState => {
    const raw = read()
    if (state && raw === seenRaw) return state
    seenRaw = raw
    const stored = parse(raw)
    if (stored) state = stored
    else save(seed())
    return state!
  }

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener)
      const onStorage = (event: StorageEvent) => {
        if (event.key === key || event.key === null) listener()
      }
      if (typeof window !== 'undefined') window.addEventListener('storage', onStorage)
      return () => {
        listeners.delete(listener)
        if (typeof window !== 'undefined') window.removeEventListener('storage', onStorage)
      }
    },
    update(change) {
      const current = getSnapshot()
      const next = change(current)
      if (next === current) return
      save(next)
      notify()
    },
    transact(change) {
      const result = change(getSnapshot())
      if (result.ok) {
        save(result.state)
        notify()
      }
      return result
    },
    reset() {
      save(seed())
      notify()
    },
  }
}
