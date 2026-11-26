'use client'

import { AchievementManager } from '@/components/achievements/achievement-manager'
import { PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { useAppState } from '@/hooks/use-app-state'

export default function AdminAchievementsPage() {
  const state = useAppState()
  if (!state) return <PageLoading />
  return (
    <div className="space-y-6">
      <PageHeader title="Achievements" description="Awards across every classroom." />
      <AchievementManager state={state} childList={state.children} awardedBy="Centre Admin" certificateBase="/admin/certificates" />
    </div>
  )
}
