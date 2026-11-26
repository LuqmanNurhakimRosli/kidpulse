'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ChildAvatar } from '@/components/child-avatar'
import { ClassroomSelect } from '@/components/classroom-select'
import { EmptyState, PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAppState } from '@/hooks/use-app-state'

export default function ChildProfilesPage() {
  const state = useAppState()
  const [query, setQuery] = useState('')

  if (!state) return <PageLoading />

  const needle = query.trim().toLowerCase()
  const matches = state.children.filter(
    (c) => c.classroomId === state.activeClassroomId && c.name.toLowerCase().includes(needle),
  )

  return (
    <div className="space-y-6">
      <PageHeader title="Child Profiles" description="Allergies, care notes and emergency contacts.">
        <ClassroomSelect state={state} />
      </PageHeader>
      <div className="max-w-sm space-y-1">
        <Label htmlFor="child-search">Search children</Label>
        <Input id="child-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="bg-card" />
      </div>
      {matches.length === 0 ? (
        <EmptyState>No children match &quot;{query.trim()}&quot;.</EmptyState>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {matches.map((child) => (
            <li key={child.id}>
              <Link
                href={`/teacher/children/${child.id}`}
                className="flex min-h-20 items-center gap-3 rounded-2xl border bg-card p-4 shadow-card transition-transform duration-200 ease-out hover:-translate-y-0.5"
              >
                <ChildAvatar childId={child.id} size={48} />
                <span>
                  <span className="block font-bold">{child.name}</span>
                  <span className="block text-sm text-muted-foreground">
                    {child.allergies.length ? `Allergy: ${child.allergies.join(', ').toLowerCase()}` : 'No recorded allergies'}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
