'use client'

import Link from 'next/link'
import { useState } from 'react'
import { EmptyState, PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { RegistrationStatusPill } from '@/components/registration/registration-status'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAppState } from '@/hooks/use-app-state'
import { REGISTRATION_LABELS } from '@/lib/domain/registration'
import { formatLongDate } from '@/lib/domain/time'
import type { RegistrationStatus } from '@/lib/domain/types'

type Filter = RegistrationStatus | 'all'
const TABS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...(Object.entries(REGISTRATION_LABELS) as [RegistrationStatus, string][]).map(([value, label]) => ({ value, label })),
]

export default function RegistrationQueuePage() {
  const state = useAppState()
  const [filter, setFilter] = useState<Filter>('all')
  if (!state) return <PageLoading />
  const visible = state.registrations.filter((r) => filter === 'all' || r.status === filter)

  return (
    <div className="space-y-6">
      <PageHeader title="Registration Queue" description="Check each submission against its document before enrolling a child." />
      <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
        <div className="max-w-full overflow-x-auto">
          <TabsList aria-label="Filter by status">
            {TABS.map((t) => <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>)}
          </TabsList>
        </div>
        <TabsContent value={filter} className="pt-2">
          {visible.length === 0 ? (
            <EmptyState>No registrations here.</EmptyState>
          ) : (
            <ul className="divide-y rounded-2xl border bg-card shadow-card">
              {visible.map((r) => (
                <li key={r.id}>
                  <Link href={`/admin/registrations/${r.id}`} className="flex min-h-20 flex-wrap items-center justify-between gap-2 p-4 hover:bg-brand-soft">
                    <span>
                      <span className="block font-bold">{r.details.childName}</span>
                      <span className="block text-sm text-muted-foreground">
                        From {r.details.guardianName}, sent {formatLongDate(new Date(r.submittedAt))}
                      </span>
                    </span>
                    <RegistrationStatusPill status={r.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
