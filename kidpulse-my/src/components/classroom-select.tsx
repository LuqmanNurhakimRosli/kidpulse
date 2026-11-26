'use client'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { AppState } from '@/lib/domain/types'
import { store } from '@/lib/store/browser-store'

/** Picks the classroom the teacher screens and the kiosk show. */
export function ClassroomSelect({ state }: { state: AppState }) {
  const rooms = state.classrooms.map((c) => ({ value: c.id, label: c.name }))
  return (
    <Select
      items={rooms}
      value={state.activeClassroomId}
      onValueChange={(id) => store.update((s) => ({ ...s, activeClassroomId: id as string }))}
    >
      <SelectTrigger aria-label="Classroom" className="min-w-44 bg-card font-semibold"><SelectValue /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {rooms.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
      </SelectContent>
    </Select>
  )
}
