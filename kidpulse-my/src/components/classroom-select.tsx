'use client'

import { SimpleSelect } from '@/components/simple-select'
import type { AppState } from '@/lib/domain/types'
import { store } from '@/lib/store/browser-store'

/** Picks the classroom the teacher screens and the kiosk show. */
export function ClassroomSelect({ state }: { state: AppState }) {
  return (
    <SimpleSelect
      label="Classroom"
      value={state.activeClassroomId}
      options={state.classrooms.map((c) => ({ value: c.id, label: c.name }))}
      onChange={(id) => store.update((s) => ({ ...s, activeClassroomId: id }))}
    />
  )
}
