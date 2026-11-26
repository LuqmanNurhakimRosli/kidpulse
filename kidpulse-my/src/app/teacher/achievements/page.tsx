'use client'

import { AchievementManager } from '@/components/achievements/achievement-manager'
import { ClassroomSelect } from '@/components/classroom-select'
import { PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { useAppState } from '@/hooks/use-app-state'

export default function TeacherAchievementsPage() {
  const state = useAppState()
  if (!state) return <PageLoading />
  return (
    <div className="space-y-6">
      <PageHeader title="Achievements" description="Celebrate what a child has done.">
        <ClassroomSelect state={state} />
      </PageHeader>
      <AchievementManager
        state={state}
        childList={state.children.filter((c) => c.classroomId === state.activeClassroomId)}
        awardedBy="Teacher Aina"
        certificateBase="/teacher/certificates"
      />
    </div>
  )
}
