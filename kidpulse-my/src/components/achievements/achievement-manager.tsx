'use client'

import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { AchievementList } from '@/components/achievements/achievement-list'
import { Field, fieldProps } from '@/components/field'
import { SimpleSelect } from '@/components/simple-select'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  ACHIEVEMENT_CATEGORIES, createAchievement, type AchievementInput, type AchievementResult,
} from '@/lib/domain/achievements'
import { resolveNow } from '@/lib/domain/time'
import type { AppState, Child } from '@/lib/domain/types'
import { store } from '@/lib/store/browser-store'

type Errors = Extract<AchievementResult, { ok: false }>['errors']

/** The award form and list, shared by the teacher and admin portals. */
export function AchievementManager({ state, childList, awardedBy, certificateBase }: {
  state: AppState; childList: Child[]; awardedBy: string; certificateBase: string
}) {
  const empty: AchievementInput = { childId: '', title: '', category: 'academic', remarks: '', awardedBy }
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState<Errors>({})
  const set = (change: Partial<AchievementInput>) => setForm((f) => ({ ...f, ...change }))
  const chosen = childList.some((c) => c.id === form.childId) ? form.childId : ''

  const save = (event: FormEvent) => {
    event.preventDefault()
    const result = store.transact((s) => createAchievement(s, { ...form, childId: chosen }, resolveNow(new Date(), s.clockOverride)))
    if (!result.ok) return setErrors(result.errors)
    setErrors({})
    setForm(empty)
    const child = result.state.children.find((c) => c.id === result.achievement.childId)
    toast.success(child && result.state.parentChildIds.includes(child.id)
      ? `Achievement saved. ${child.name}'s parent can see it in the parent portal.`
      : 'Achievement saved')
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[24rem_1fr]">
      <form onSubmit={save} noValidate className="space-y-4 rounded-2xl border bg-card p-5 shadow-card">
        <h2 className="text-lg font-bold">New achievement</h2>
        <Field id="award-child" label="Child" error={errors.childId}>
          <SimpleSelect
            {...fieldProps('award-child', errors.childId)}
            label="Child"
            className="w-full"
            value={chosen || null}
            options={childList.map((c) => ({ value: c.id, label: c.name }))}
            onChange={(childId) => set({ childId })}
          />
        </Field>
        <Field id="award-title" label="Title" error={errors.title}>
          <Input {...fieldProps('award-title', errors.title)} value={form.title} onChange={(e) => set({ title: e.target.value })} />
        </Field>
        <Field id="award-category" label="Category">
          <SimpleSelect
            id="award-category"
            label="Category"
            className="w-full"
            value={form.category}
            options={ACHIEVEMENT_CATEGORIES}
            onChange={(category) => set({ category })}
          />
        </Field>
        <Field id="award-remarks" label="Remarks (optional)" error={errors.remarks}>
          <Textarea {...fieldProps('award-remarks', errors.remarks)} rows={3} value={form.remarks} onChange={(e) => set({ remarks: e.target.value })} />
        </Field>
        <Button type="submit" size="lg" className="w-full">Save achievement</Button>
      </form>
      <section className="space-y-3">
        <h2 className="text-lg font-bold">Awarded</h2>
        <AchievementList
          achievements={state.achievements.filter((a) => childList.some((c) => c.id === a.childId))}
          childList={state.children}
          certificateBase={certificateBase}
        />
      </section>
    </div>
  )
}
