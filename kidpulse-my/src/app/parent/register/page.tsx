'use client'

import { BackLink } from '@/components/back-link'
import { PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { RegisterForm } from '@/components/registration/register-form'
import { useAppState } from '@/hooks/use-app-state'
import { availableSamples } from '@/lib/domain/registration'

export default function RegisterPage() {
  const state = useAppState()
  if (!state) return <PageLoading />
  return (
    <div className="space-y-4">
      <BackLink href="/parent/profile">Profile</BackLink>
      <PageHeader title="Register a Child" description="The centre checks every registration before enrolling." />
      <RegisterForm classrooms={state.classrooms} samples={availableSamples(state)} />
    </div>
  )
}
