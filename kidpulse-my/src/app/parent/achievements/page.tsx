'use client'

import { AchievementList } from '@/components/achievements/achievement-list'
import { PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { ChildSwitcher, parentChildren } from '@/components/parent/child-switcher'
import { useAppState } from '@/hooks/use-app-state'

export default function ParentAchievementsPage() {
  const state = useAppState()
  if (!state) return <PageLoading />
  const { active } = parentChildren(state)
  return (
    <div className="space-y-6">
      <PageHeader title="Achievements" description="Moments the teachers wanted you to see." />
      <ChildSwitcher state={state} />
      <AchievementList
        achievements={state.achievements.filter((a) => a.childId === active?.id)}
        childList={state.children}
        certificateBase="/parent/certificates"
      />
    </div>
  )
}
