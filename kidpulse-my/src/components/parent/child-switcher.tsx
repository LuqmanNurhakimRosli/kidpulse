'use client'

import { ChildAvatar } from '@/components/child-avatar'
import type { AppState, Child } from '@/lib/domain/types'
import { store } from '@/lib/store/browser-store'

/** The demo parent's own children, and the one being viewed. */
export function parentChildren(state: AppState): { children: Child[]; active: Child | undefined } {
  const children = state.parentChildIds.flatMap((id) => state.children.filter((c) => c.id === id))
  return { children, active: children.find((c) => c.id === state.activeChildId) ?? children[0] }
}

export function ChildSwitcher({ state }: { state: AppState }) {
  const { children, active } = parentChildren(state)
  return (
    <div role="group" aria-label="Your children" className="flex gap-2 overflow-x-auto p-1">
      {children.map((child) => (
        <button
          key={child.id}
          type="button"
          aria-pressed={child.id === active?.id}
          onClick={() => store.update((s) => ({ ...s, activeChildId: child.id }))}
          className="flex min-h-12 shrink-0 items-center gap-2 rounded-full border bg-card py-1 pr-4 pl-1 font-semibold transition-colors aria-pressed:border-primary aria-pressed:bg-brand-soft aria-pressed:text-primary"
        >
          <ChildAvatar childId={child.id} size={38} />
          {child.name}
        </button>
      ))}
    </div>
  )
}
