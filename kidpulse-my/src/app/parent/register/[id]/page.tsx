'use client'

import { useParams } from 'next/navigation'
import { useState } from 'react'
import { BackLink } from '@/components/back-link'
import { PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { RegisterForm } from '@/components/registration/register-form'
import { useAppState } from '@/hooks/use-app-state'
import type { AppState } from '@/lib/domain/types'

function Correction({ state, id }: { state: AppState; id: string }) {
  // Remember what was opened, so the form stays put while it is being resubmitted.
  const [registration] = useState(() =>
    state.registrations.find((r) => r.id === id && r.fromDemoParent && r.status === 'correction_requested'))
  if (!registration) return <PageHeader title="Nothing to correct" description="This registration is not waiting for changes from you." />
  return (
    <>
      <PageHeader title="Correct the Registration" description={`Centre's note: ${registration.reviewNote}`} />
      <RegisterForm classrooms={state.classrooms} replace={registration} />
    </>
  )
}

export default function CorrectRegistrationPage() {
  const { id } = useParams<{ id: string }>()
  const state = useAppState()
  if (!state) return <PageLoading />
  return (
    <div className="space-y-4">
      <BackLink href="/parent/profile">Profile</BackLink>
      <Correction key={id} state={state} id={id} />
    </div>
  )
}
