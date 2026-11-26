'use client'

import { useEffect, useState } from 'react'
import { ActivityList } from '@/components/activity-list'
import { BackLink } from '@/components/back-link'
import { PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { useAppState } from '@/hooks/use-app-state'
import { useNow } from '@/hooks/use-now'
import { getActivity, type Activity } from '@/lib/domain/activity'
import { store } from '@/lib/store/browser-store'

function Updates({ items, readAt }: { items: Activity[]; readAt: string | null }) {
  // What was unread on arrival stays highlighted for this visit.
  const [since] = useState(readAt)
  const newest = items[0]?.at

  useEffect(() => {
    if (!newest) return
    store.update((s) => (s.notificationsReadAt && s.notificationsReadAt >= newest ? s : { ...s, notificationsReadAt: newest }))
  }, [newest])

  return <ActivityList items={items} unreadSince={since} />
}

export default function NotificationsPage() {
  const state = useAppState()
  const now = useNow()
  if (!state || !now) return <PageLoading />
  return (
    <div className="space-y-4">
      <BackLink href="/parent">Home</BackLink>
      <PageHeader title="Notifications" description="Centre news and updates about your children." />
      <Updates items={getActivity(state, state.parentChildIds, now)} readAt={state.notificationsReadAt} />
    </div>
  )
}
