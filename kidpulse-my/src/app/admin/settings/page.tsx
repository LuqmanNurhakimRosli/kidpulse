'use client'

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Field, fieldProps } from '@/components/field'
import { PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAppState } from '@/hooks/use-app-state'
import { updateCentre, type CentreInput } from '@/lib/domain/centre'
import { calculateOvertime, describeOvertime } from '@/lib/domain/overtime'
import type { AppState, Centre } from '@/lib/domain/types'
import { store } from '@/lib/store/browser-store'

const toInput = (c: Centre): CentreInput => ({
  name: c.name,
  closingTime: c.closingTime,
  graceMinutes: String(c.graceMinutes),
  blockMinutes: String(c.blockMinutes),
  rateRM: String(c.ratePerBlockSen / 100),
})

const FIELDS: { key: keyof CentreInput; label: string; type: string }[] = [
  { key: 'name', label: 'Centre name', type: 'text' },
  { key: 'closingTime', label: 'Closing time', type: 'time' },
  { key: 'graceMinutes', label: 'Grace period (minutes)', type: 'text' },
  { key: 'blockMinutes', label: 'Block length (minutes)', type: 'text' },
  { key: 'rateRM', label: 'Fee per block (RM)', type: 'text' },
]

function SettingsForm({ state }: { state: AppState }) {
  const [form, setForm] = useState(() => toInput(state.centre))
  const [errors, setErrors] = useState<Partial<Record<keyof CentreInput, string>>>({})

  const draft = updateCentre(state, form)
  const rules = draft.ok ? draft.state.centre : state.centre
  const [hours, minutes] = rules.closingTime.split(':').map(Number)
  const example = describeOvertime(calculateOvertime(new Date(2000, 0, 1, hours, minutes + 40), rules), rules)

  const save = (event: FormEvent) => {
    event.preventDefault()
    const result = store.transact((s) => updateCentre(s, form))
    if (!result.ok) return setErrors(result.errors)
    setErrors({})
    toast.success('Settings saved')
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,28rem)_1fr]">
      <form onSubmit={save} noValidate className="space-y-4 rounded-2xl border bg-card p-5 shadow-card">
        {FIELDS.map(({ key, label, type }) => (
          <Field key={key} id={`centre-${key}`} label={label} error={errors[key]}>
            <Input
              {...fieldProps(`centre-${key}`, errors[key])}
              type={type}
              inputMode={type === 'text' && key !== 'name' ? 'decimal' : undefined}
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            />
          </Field>
        ))}
        <Button type="submit" size="lg" className="w-full">Save settings</Button>
      </form>
      <section className="space-y-3 rounded-2xl bg-brand-soft p-5">
        <h2 className="font-bold">Pick-up 40 minutes after closing</h2>
        <p className="text-xl font-extrabold text-accent-foreground">{example}</p>
        <p className="text-sm text-accent-foreground">New rules apply to later check-outs. Fees already recorded do not change.</p>
      </section>
    </div>
  )
}

export default function SettingsPage() {
  const state = useAppState()
  if (!state) return <PageLoading />
  return (
    <div className="space-y-6">
      <PageHeader title="Centre Settings" description="Opening rules used to work out late pick-up fees." />
      <SettingsForm key={JSON.stringify(state.centre)} state={state} />
    </div>
  )
}
