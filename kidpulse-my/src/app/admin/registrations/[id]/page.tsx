'use client'

import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'
import { Field, fieldProps } from '@/components/field'
import { PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { RegistrationStatusPill } from '@/components/registration/registration-status'
import { SampleDocumentView } from '@/components/registration/sample-document-view'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useAppState } from '@/hooks/use-app-state'
import {
  maskId, PACKAGES, reviewRegistration, SAMPLE_DOCUMENTS, type ReviewDecision,
} from '@/lib/domain/registration'
import { formatLongDate, fromDateKey, resolveNow } from '@/lib/domain/time'
import type { RegistrationDetails } from '@/lib/domain/types'
import { store } from '@/lib/store/browser-store'

const back = (
  <Link href="/admin/registrations" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary">
    <ArrowLeft aria-hidden className="size-4" /> Registration queue
  </Link>
)

const LABELS: Record<keyof RegistrationDetails, string> = {
  childName: "Child's name", mykid: 'MyKid number', dateOfBirth: 'Date of birth', guardianName: 'Parent or guardian',
}

export default function RegistrationReviewPage() {
  const { id } = useParams<{ id: string }>()
  const state = useAppState()
  const [revealed, setRevealed] = useState(false)
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  if (!state) return <PageLoading />

  const registration = state.registrations.find((r) => r.id === id)
  if (!registration) {
    return (
      <div className="space-y-4">
        {back}
        <PageHeader title="Registration not found" description="It may have been removed by a demo reset." />
      </div>
    )
  }
  const document = SAMPLE_DOCUMENTS.find((d) => d.id === registration.documentId)

  const decide = (decision: ReviewDecision) => {
    const result = store.transact((s) => reviewRegistration(s, registration.id, decision, note, resolveNow(new Date(), s.clockOverride)))
    if (!result.ok) return setError(result.error)
    setError(null)
    toast.success(`Decision sent to ${registration.details.guardianName}`)
  }

  const display = (key: keyof RegistrationDetails, value: string) => {
    if (key === 'mykid') return revealed ? value : maskId(value)
    return key === 'dateOfBirth' ? formatLongDate(fromDateKey(value)) : value
  }

  return (
    <div className="space-y-6">
      {back}
      <PageHeader title={registration.details.childName} description={`Sent ${formatLongDate(new Date(registration.submittedAt))}`}>
        <RegistrationStatusPill status={registration.status} />
      </PageHeader>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section aria-label="Document" className="space-y-3">
          <h2 className="text-lg font-bold">Document</h2>
          {document ? <SampleDocumentView document={document} showNumber={revealed} /> : <p>This sample document is not available.</p>}
        </section>

        <section aria-label="Submitted details" className="space-y-3">
          <h2 className="text-lg font-bold">Submitted details</h2>
          <dl className="divide-y rounded-2xl border bg-card shadow-card">
            {(Object.keys(LABELS) as (keyof RegistrationDetails)[]).map((key) => {
              const value = registration.details[key]
              const changed = document && document.read[key] !== value
              return (
                <div key={key} className="space-y-1 p-4">
                  <dt className="text-sm text-muted-foreground">{LABELS[key]}</dt>
                  <dd className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold break-words">{display(key, value)}</span>
                    {key === 'mykid' && (
                      <Button variant="ghost" size="sm" onClick={() => setRevealed((v) => !v)}>
                        {revealed ? 'Hide number' : 'Show number'}
                      </Button>
                    )}
                  </dd>
                  {document && (
                    <dd className={`text-sm ${changed ? 'font-bold text-warning' : 'text-muted-foreground'}`}>
                      {changed ? 'Parent changed the read value. ' : ''}
                      Read with {Math.round(document.confidence[key] * 100)}% confidence.
                    </dd>
                  )}
                </div>
              )
            })}
            {[
              ['Phone', registration.guardianPhone],
              ['Classroom', state.classrooms.find((c) => c.id === registration.classroomId)?.name],
              ['Package', PACKAGES.find((p) => p.value === registration.carePackage)?.label],
              ['Allergies', registration.allergies || 'None declared'],
            ].map(([label, value]) => (
              <div key={label} className="space-y-1 p-4">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="font-semibold break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      {registration.status === 'pending' ? (
        <section aria-label="Decision" className="space-y-4 rounded-2xl border bg-card p-5 shadow-card">
          <Field id="review-note" label="Note to the parent" error={undefined}>
            <Textarea {...fieldProps('review-note', undefined)} rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          <p className="text-sm text-muted-foreground">A note is required to reject or to ask for a correction.</p>
          {error && <p role="alert" className="rounded-xl bg-destructive-soft p-3 text-sm font-semibold text-destructive">{error}</p>}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={() => decide('approved')}>Approve</Button>
            <Button size="lg" variant="secondary" onClick={() => decide('correction_requested')}>Request correction</Button>
            <Button size="lg" variant="destructive" onClick={() => decide('rejected')}>Reject</Button>
          </div>
        </section>
      ) : (
        registration.reviewNote && (
          <p className="rounded-2xl border bg-card p-4"><strong>Note sent:</strong> {registration.reviewNote}</p>
        )
      )}
    </div>
  )
}
