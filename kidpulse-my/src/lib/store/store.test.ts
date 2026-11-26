import { describe, expect, it } from 'vitest'
import { checkIn, getStatus } from '@/lib/domain/attendance'
import { createSeed } from './seed'
import { createStore, type Store } from './store'

class Mem {
  m = new Map<string, string>()
  getItem(k: string) { return this.m.get(k) ?? null }
  setItem(k: string, v: string) { this.m.set(k, v) }
}
const now = new Date(2026, 10, 26, 9, 0)
const seed = () => createSeed(now)
const status = (s: Store, id: string) => getStatus(s.getSnapshot(), id, '2026-11-26')

describe('store', () => {
  it('saves the first seed so history survives to the next day', () => {
    const mem = new Mem()
    createStore(mem, seed).getSnapshot()
    expect(mem.getItem('kidpulse-my/v1')).not.toBeNull()
  })
  it('persists across instances', () => {
    const mem = new Mem()
    createStore(mem, seed).transact((s) => checkIn(s, 'c02', now))
    expect(status(createStore(mem, seed), 'c02')).toBe('checked_in')
  })
  it('keeps changes from two tabs', () => {
    const mem = new Mem(), a = createStore(mem, seed), b = createStore(mem, seed)
    a.getSnapshot(); b.getSnapshot()
    a.transact((s) => checkIn(s, 'c02', now))
    b.transact((s) => checkIn(s, 'c11', now))
    for (const s of [a, b]) expect([status(s, 'c02'), status(s, 'c11')]).toEqual(['checked_in', 'checked_in'])
  })
  it('returns a stable snapshot', () => {
    const s = createStore(new Mem(), seed)
    expect(s.getSnapshot()).toBe(s.getSnapshot())
  })
  it.each(['{bad', '{"version":2}', '{"version":1}', 'null'])('recovers from stored %s', (raw) => {
    const mem = new Mem()
    mem.setItem('kidpulse-my/v1', raw)
    expect(createStore(mem, seed).getSnapshot().children).toHaveLength(20)
  })
  it.each([
    ['missing', null],
    ['blocked', { getItem(): string { throw new Error('blocked') }, setItem() { throw new Error('blocked') } }],
    ['full', { getItem: () => null, setItem() { throw new Error('quota') } }],
  ])('works in memory when storage is %s', (_, storage) => {
    const s = createStore(storage, seed)
    s.transact((x) => checkIn(x, 'c02', now))
    expect(status(s, 'c02')).toBe('checked_in')
  })
  it('notifies only on real change and rejects repeats', () => {
    const s = createStore(new Mem(), seed)
    let calls = 0
    s.subscribe(() => calls++)
    s.update((x) => x)
    expect(calls).toBe(0)
    expect(s.transact((x) => checkIn(x, 'c02', now)).ok).toBe(true)
    expect(s.transact((x) => checkIn(x, 'c02', now)).ok).toBe(false)
    expect(calls).toBe(1)
    s.reset()
    expect(status(s, 'c02')).toBe('scheduled')
  })
})
