import { createSeed } from './seed'
import { createStore, type StorageLike } from './store'

function browserStorage(): StorageLike | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

/** The one store every page shares. */
export const store = createStore(browserStorage(), () => createSeed(new Date()))
