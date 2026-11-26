'use client'

import Link from 'next/link'
import { ChildAvatar } from '@/components/child-avatar'
import { EmptyState, PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { ChildSwitcher, parentChildren } from '@/components/parent/child-switcher'
import { RegistrationStatusPill } from '@/components/registration/registration-status'
import { buttonVariants } from '@/components/ui/button'
import { useAppState } from '@/hooks/use-app-state'
import { maskId } from '@/lib/domain/registration'
import { formatLongDate } from '@/lib/domain/time'

export default function ParentProfilePage() {
  const state = useAppState()
  if (!state) return <PageLoading />
  const { active } = parentChildren(state)
  const registrations = state.registrations.filter((r) => r.fromDemoParent)
  const room = state.classrooms.find((c) => c.id === active?.classroomId)

  return (
    <div className="space-y-6">
      <PageHeader title="Profile" description="Your child's details and registrations." />
      <ChildSwitcher state={state} />
      {active && (
        <section aria-label="Child details" className="rounded-2xl border bg-card shadow-card">
          <div className="flex items-center gap-4 border-b p-5">
            <ChildAvatar childId={active.id} size={72} />
            <div>
              <h2 className="text-2xl font-extrabold">{active.name}</h2>
              <p className="text-muted-foreground">{room?.name} classroom</p>
            </div>
          </div>
          <dl className="divide-y">
            {[
              ['Allergies', active.allergies.join(', ') || 'None recorded'],
              ['Care notes', active.careNotes],
              ['Emergency contact', `${active.guardianName}, ${active.guardianPhone}`],
            ].map(([label, value]) => (
              <div key={label} className="p-4">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="font-semibold break-words">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="border-t p-4 text-sm text-muted-foreground">Ask the centre to change these details.</p>
        </section>
      )}
      <section aria-label="Registrations" className="space-y-3">
        <h2 className="text-lg font-bold">Registrations</h2>
        {registrations.length === 0 ? (
          <EmptyState>You have not sent a registration from this demo yet.</EmptyState>
        ) : (
          <ul className="space-y-3">
            {registrations.map((r) => (
              <li key={r.id} className="space-y-2 rounded-2xl border bg-card p-4 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold">{r.details.childName}</h3>
                  <RegistrationStatusPill status={r.status} />
                </div>
                <p className="text-sm text-muted-foreground">
                  MyKid {maskId(r.details.mykid)}, sent {formatLongDate(new Date(r.submittedAt))}
                </p>
                {r.reviewNote && <p className="text-sm break-words"><strong>Centre&apos;s note:</strong> {r.reviewNote}</p>}
                {r.status === 'correction_requested' && (
                  <Link href={`/parent/register/${r.id}`} className={`w-full ${buttonVariants({ size: 'lg' })}`}>Correct and resubmit</Link>
                )}
              </li>
            ))}
          </ul>
        )}
        <Link href="/parent/register" className={`w-full ${buttonVariants({ variant: 'secondary', size: 'lg' })}`}>Register a child</Link>
      </section>
    </div>
  )
}
