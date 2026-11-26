'use client'

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Field, fieldProps } from '@/components/field'
import { SimpleSelect } from '@/components/simple-select'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { updateChild, type ChildInput } from '@/lib/domain/centre'
import type { Child, Classroom } from '@/lib/domain/types'
import { store } from '@/lib/store/browser-store'

function EditForm({ child, classrooms, onClose }: { child: Child; classrooms: Classroom[]; onClose: () => void }) {
  const [form, setForm] = useState<ChildInput>({
    classroomId: child.classroomId,
    allergies: child.allergies.join(', '),
    careNotes: child.careNotes,
    guardianName: child.guardianName,
    guardianPhone: child.guardianPhone,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof ChildInput, string>>>({})
  const set = (change: Partial<ChildInput>) => setForm((f) => ({ ...f, ...change }))

  const save = (event: FormEvent) => {
    event.preventDefault()
    const result = store.transact((s) => updateChild(s, child.id, form))
    if (!result.ok) return setErrors(result.errors)
    toast.success(`${child.name} updated`)
    onClose()
  }

  const text = (key: 'allergies' | 'guardianName' | 'guardianPhone', label: string) => (
    <Field id={`child-${key}`} label={label} error={errors[key]}>
      <Input {...fieldProps(`child-${key}`, errors[key])} value={form[key]} onChange={(e) => set({ [key]: e.target.value })} />
    </Field>
  )

  return (
    <form onSubmit={save} noValidate className="space-y-4">
      <Field id="child-classroom" label="Classroom" error={errors.classroomId}>
        <SimpleSelect
          {...fieldProps('child-classroom', errors.classroomId)}
          label="Classroom"
          className="w-full"
          value={form.classroomId}
          options={classrooms.map((c) => ({ value: c.id, label: c.name }))}
          onChange={(classroomId) => set({ classroomId })}
        />
      </Field>
      {text('allergies', 'Allergies')}
      <Field id="child-careNotes" label="Care notes" error={errors.careNotes}>
        <Textarea {...fieldProps('child-careNotes', errors.careNotes)} rows={2} maxLength={300} value={form.careNotes} onChange={(e) => set({ careNotes: e.target.value })} />
      </Field>
      {text('guardianName', 'Parent or guardian')}
      {text('guardianPhone', 'Emergency phone')}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit">Save changes</Button>
      </div>
    </form>
  )
}

export function EditChildDialog({ child, classrooms, onClose }: { child: Child | undefined; classrooms: Classroom[]; onClose: () => void }) {
  return (
    <Dialog open={Boolean(child)} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-md">
        {child && (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-extrabold">Edit {child.name}</DialogTitle>
              <DialogDescription>Teachers see these details on the child profile.</DialogDescription>
            </DialogHeader>
            <EditForm key={child.id} child={child} classrooms={classrooms} onClose={onClose} />
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
