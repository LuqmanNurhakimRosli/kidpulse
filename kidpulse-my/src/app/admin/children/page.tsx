'use client'

import { useState } from 'react'
import { EditChildDialog } from '@/components/admin/edit-child-dialog'
import { ChildAvatar } from '@/components/child-avatar'
import { EmptyState, PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { SimpleSelect } from '@/components/simple-select'
import { StatusBadge } from '@/components/status-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAppState } from '@/hooks/use-app-state'
import { useNow } from '@/hooks/use-now'
import { getStatus } from '@/lib/domain/attendance'
import { toDateKey } from '@/lib/domain/time'

export default function AdminChildrenPage() {
  const state = useAppState()
  const now = useNow()
  const [query, setQuery] = useState('')
  const [room, setRoom] = useState('all')
  const [editing, setEditing] = useState<string | null>(null)
  if (!state || !now) return <PageLoading />

  const needle = query.trim().toLowerCase()
  const matches = state.children.filter(
    (c) => (room === 'all' || c.classroomId === room) && c.name.toLowerCase().includes(needle),
  )

  return (
    <div className="space-y-6">
      <PageHeader title="Children" description={`${state.children.length} enrolled at ${state.centre.name}.`} />
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full max-w-sm space-y-1">
          <Label htmlFor="admin-child-search">Search children</Label>
          <Input id="admin-child-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="bg-card" />
        </div>
        <SimpleSelect
          label="Classroom"
          value={room}
          options={[{ value: 'all', label: 'All classrooms' }, ...state.classrooms.map((c) => ({ value: c.id, label: c.name }))]}
          onChange={setRoom}
        />
      </div>
      {matches.length === 0 ? (
        <EmptyState>No children match this search.</EmptyState>
      ) : (
        <div className="relative overflow-x-auto rounded-2xl border bg-card shadow-card">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="border-b bg-muted/60">
              <tr>
                {['Child', 'Classroom', 'Today', 'Allergies', 'Guardian', ''].map((h, i) => (
                  <th key={i} scope="col" className="px-4 py-3 font-bold">{h || <span className="sr-only">Actions</span>}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {matches.map((child) => (
                <tr key={child.id}>
                  <th scope="row" className="px-4 py-2">
                    <span className="flex items-center gap-3 font-bold">
                      <ChildAvatar childId={child.id} size={36} />
                      {child.name}
                    </span>
                  </th>
                  <td className="px-4 py-2">{state.classrooms.find((c) => c.id === child.classroomId)?.name}</td>
                  <td className="px-4 py-2"><StatusBadge status={getStatus(state, child.id, toDateKey(now))} /></td>
                  <td className="px-4 py-2">{child.allergies.join(', ') || '–'}</td>
                  <td className="px-4 py-2">{child.guardianName}</td>
                  <td className="px-4 py-2 text-right">
                    <Button variant="outline" size="sm" aria-label={`Edit ${child.name}`} onClick={() => setEditing(child.id)}>Edit</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <EditChildDialog
        child={state.children.find((c) => c.id === editing)}
        classrooms={state.classrooms}
        onClose={() => setEditing(null)}
      />
    </div>
  )
}
