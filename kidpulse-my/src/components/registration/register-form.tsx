'use client'

import { LoaderCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Field, fieldProps } from '@/components/field'
import { EmptyState } from '@/components/page-header'
import { SampleDocumentView } from '@/components/registration/sample-document-view'
import { SimpleSelect } from '@/components/simple-select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  PACKAGES, SAMPLE_DOCUMENTS, submitRegistration, type RegistrationErrors, type RegistrationInput, type SampleDocument,
} from '@/lib/domain/registration'
import { formatRM, resolveNow } from '@/lib/domain/time'
import type { Classroom, Registration, RegistrationDetails } from '@/lib/domain/types'
import { store } from '@/lib/store/browser-store'

const READING_MS = 1500
const SURE_ENOUGH = 0.8

const DETAIL_FIELDS: { key: keyof RegistrationDetails; label: string; type: string }[] = [
  { key: 'childName', label: "Child's name", type: 'text' },
  { key: 'mykid', label: 'MyKid number', type: 'text' },
  { key: 'dateOfBirth', label: 'Date of birth', type: 'date' },
  { key: 'guardianName', label: 'Parent or guardian', type: 'text' },
]

function DetailsForm({ document, classrooms, replace }: { document: SampleDocument; classrooms: Classroom[]; replace?: Registration }) {
  const router = useRouter()
  const [form, setForm] = useState<RegistrationInput>(() => ({
    documentId: document.id,
    details: replace ? replace.details : document.read,
    guardianPhone: replace?.guardianPhone ?? '012-000 0002',
    classroomId: replace?.classroomId ?? classrooms[0].id,
    carePackage: replace?.carePackage ?? 'full_day',
    allergies: replace?.allergies ?? '',
    consent: false,
    fromDemoParent: true,
  }))
  const [errors, setErrors] = useState<RegistrationErrors>({})
  const set = (change: Partial<RegistrationInput>) => setForm((f) => ({ ...f, ...change }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = store.transact((s) => submitRegistration(s, form, resolveNow(new Date(), s.clockOverride), replace?.id))
    if (!result.ok) return setErrors(result.errors)
    toast.success('Registration sent to the centre')
    router.push('/parent/profile')
  }

  return (
    <div className="space-y-6">
      <SampleDocumentView document={document} showNumber />
      <form onSubmit={submit} noValidate className="space-y-4 rounded-2xl border bg-card p-5 shadow-card">
        <h2 className="text-lg font-bold">Check the details</h2>
        {errors.documentId && <p role="alert" className="font-semibold text-destructive">{errors.documentId}</p>}
        {DETAIL_FIELDS.map(({ key, label, type }) => {
          const confidence = document.confidence[key]
          const unsure = confidence < SURE_ENOUGH && form.details[key] === document.read[key]
          return (
            <Field key={key} id={`reg-${key}`} label={label} error={errors[key]}>
              <Input
                {...fieldProps(`reg-${key}`, errors[key])}
                type={type}
                value={form.details[key]}
                onChange={(e) => set({ details: { ...form.details, [key]: e.target.value } })}
                className={unsure ? 'border-amber bg-warning-soft' : ''}
              />
              {!replace && (
                <p className={`text-sm ${unsure ? 'font-bold text-warning' : 'text-muted-foreground'}`}>
                  {Math.round(confidence * 100)}% sure.{unsure ? ' Please check.' : ''}
                </p>
              )}
            </Field>
          )
        })}
        <Field id="reg-phone" label="Phone number" error={errors.guardianPhone}>
          <Input {...fieldProps('reg-phone', errors.guardianPhone)} type="tel" value={form.guardianPhone} onChange={(e) => set({ guardianPhone: e.target.value })} />
        </Field>
        <Field id="reg-classroom" label="Classroom" error={errors.classroomId}>
          <SimpleSelect
            {...fieldProps('reg-classroom', errors.classroomId)}
            label="Classroom"
            className="w-full"
            value={form.classroomId}
            options={classrooms.map((c) => ({ value: c.id, label: c.name }))}
            onChange={(classroomId) => set({ classroomId })}
          />
        </Field>
        <Field id="reg-package" label="Care package">
          <SimpleSelect
            id="reg-package"
            label="Care package"
            className="w-full"
            value={form.carePackage}
            options={PACKAGES.map((p) => ({ value: p.value, label: `${p.label}, ${formatRM(p.feeSen)} a month` }))}
            onChange={(carePackage) => set({ carePackage })}
          />
        </Field>
        <Field id="reg-allergies" label="Allergies">
          <Input id="reg-allergies" value={form.allergies} placeholder="Separate with commas" onChange={(e) => set({ allergies: e.target.value })} />
        </Field>
        <div>
          <label className="flex min-h-11 items-start gap-3">
            <input
              type="checkbox"
              checked={form.consent}
              onChange={(e) => set({ consent: e.target.checked })}
              aria-describedby={errors.consent ? 'reg-consent-error' : undefined}
              className="mt-1 size-5 shrink-0 accent-primary"
            />
            <span className="text-sm">
              I agree that the centre may use these details to register and care for my child, as required for consent under
              the Personal Data Protection Act. (Demo only: nothing leaves this browser.)
            </span>
          </label>
          {errors.consent && <p id="reg-consent-error" className="text-sm font-semibold text-destructive">{errors.consent}</p>}
        </div>
        <Button type="submit" size="lg" className="w-full">Submit registration</Button>
      </form>
    </div>
  )
}

/** Pick a sample document, watch it being "read", then correct and send the details. */
export function RegisterForm({ classrooms, samples = [], replace }: {
  classrooms: Classroom[]
  /** Documents offered for a new registration. */
  samples?: SampleDocument[]
  replace?: Registration
}) {
  const [picked, setPicked] = useState(replace?.documentId ?? '')
  const [step, setStep] = useState<'choose' | 'reading' | 'check'>(replace ? 'check' : 'choose')
  const document = SAMPLE_DOCUMENTS.find((d) => d.id === picked)

  useEffect(() => {
    if (step !== 'reading') return
    const timer = setTimeout(() => setStep('check'), READING_MS)
    return () => clearTimeout(timer)
  }, [step])

  if (step === 'check' && document) return <DetailsForm document={document} classrooms={classrooms} replace={replace} />
  if (step === 'reading') {
    return (
      <p role="status" className="flex flex-col items-center gap-3 rounded-2xl border bg-card p-10 font-semibold">
        <LoaderCircle aria-hidden className="size-10 animate-spin text-primary" />
        Reading the sample document (simulated)…
      </p>
    )
  }
  if (samples.length === 0) {
    return <EmptyState>Every sample document already has a registration. Reset the demo data to start again.</EmptyState>
  }
  return (
    <fieldset className="space-y-3 rounded-2xl border bg-card p-5 shadow-card">
      <legend className="sr-only">Sample document</legend>
      <p className="font-bold">Choose a sample birth record</p>
      <p className="text-sm text-muted-foreground">Real documents cannot be uploaded in this demo.</p>
      {samples.map((d) => (
        <label key={d.id} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border px-4 font-semibold has-checked:border-primary has-checked:bg-brand-soft">
          <input type="radio" name="sample" checked={picked === d.id} onChange={() => setPicked(d.id)} className="size-4 accent-primary" />
          {d.label}
        </label>
      ))}
      <Button size="lg" className="w-full" disabled={!picked} onClick={() => setStep('reading')}>Read document</Button>
    </fieldset>
  )
}
