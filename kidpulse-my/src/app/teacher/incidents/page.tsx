'use client'

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { ClassroomSelect } from '@/components/classroom-select'
import { Field, fieldProps } from '@/components/field'
import { IncidentList } from '@/components/incident-list'
import { PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { SimpleSelect } from '@/components/simple-select'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { useAppState } from '@/hooks/use-app-state'
import { createIncident, INCIDENT_TYPES, type IncidentInput, type IncidentResult } from '@/lib/domain/incidents'
import { resolveNow } from '@/lib/domain/time'
import { store } from '@/lib/store/browser-store'

const EMPTY: IncidentInput = { childId: '', type: 'injury', description: '', actionTaken: '' }
type Errors = Extract<IncidentResult, { ok: false }>['errors']

export default function IncidentsPage() {
  const state = useAppState()
  const [form, setForm] = useState<IncidentInput>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})

  if (!state) return <PageLoading />

  const roster = state.children.filter((c) => c.classroomId === state.activeClassroomId)
  const set = (change: Partial<IncidentInput>) => setForm((f) => ({ ...f, ...change }))

  const save = (event: FormEvent) => {
    event.preventDefault()
    // A child from another classroom must be chosen again after switching rooms.
    const childId = roster.some((c) => c.id === form.childId) ? form.childId : ''
    const result = store.transact((s) => createIncident(s, { ...form, childId }, resolveNow(new Date(), s.clockOverride)))
    if (!result.ok) return setErrors(result.errors)
    setErrors({})
    setForm(EMPTY)
    toast.success('Incident report saved')
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Incidents" description="Record what happened and what you did about it.">
        <ClassroomSelect state={state} />
      </PageHeader>
      <div className="grid items-start gap-6 xl:grid-cols-[24rem_1fr]">
        <form onSubmit={save} noValidate className="space-y-4 rounded-2xl border bg-card p-5 shadow-card">
          <h2 className="text-lg font-bold">New report</h2>
          <Field id="incident-child" label="Child" error={errors.childId}>
            <SimpleSelect
              {...fieldProps('incident-child', errors.childId)}
              label="Child"
              className="w-full"
              value={roster.some((c) => c.id === form.childId) ? form.childId : null}
              options={roster.map((c) => ({ value: c.id, label: c.name }))}
              onChange={(childId) => set({ childId })}
            />
          </Field>
          <Field id="incident-type" label="Type">
            <SimpleSelect
              id="incident-type"
              label="Type"
              className="w-full"
              value={form.type}
              options={INCIDENT_TYPES}
              onChange={(type) => set({ type })}
            />
          </Field>
          <Field id="incident-description" label="What happened" error={errors.description}>
            <Textarea {...fieldProps('incident-description', errors.description)} rows={3} value={form.description} onChange={(e) => set({ description: e.target.value })} />
          </Field>
          <Field id="incident-action" label="Action taken" error={errors.actionTaken}>
            <Textarea {...fieldProps('incident-action', errors.actionTaken)} rows={3} value={form.actionTaken} onChange={(e) => set({ actionTaken: e.target.value })} />
          </Field>
          <Button type="submit" size="lg" className="w-full">Save report</Button>
        </form>
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Recent reports</h2>
          <IncidentList
            incidents={state.incidents.filter((i) => roster.some((c) => c.id === i.childId))}
            childList={state.children}
          />
        </section>
      </div>
    </div>
  )
}
