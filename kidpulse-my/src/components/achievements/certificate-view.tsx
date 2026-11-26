'use client'

import { Award } from 'lucide-react'
import { useParams } from 'next/navigation'
import { BackLink } from '@/components/back-link'
import { Brand } from '@/components/brand'
import { PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { PrintButton } from '@/components/print-button'
import { useAppState } from '@/hooks/use-app-state'
import { formatLongDate } from '@/lib/domain/time'

/** A printable sample certificate. With `ownOnly`, other families' awards are treated as missing. */
export function CertificateView({ back, ownOnly = false }: { back: string; ownOnly?: boolean }) {
  const { id } = useParams<{ id: string }>()
  const state = useAppState()
  if (!state) return <PageLoading />

  const award = state.achievements.find((a) => a.id === id && (!ownOnly || state.parentChildIds.includes(a.childId)))
  const link = <BackLink href={back}>Back to achievements</BackLink>
  if (!award) {
    return (
      <div className="space-y-4">
        {link}
        <PageHeader title="Certificate not found" description="There is no such certificate in this account." />
      </div>
    )
  }

  const child = state.children.find((c) => c.id === award.childId)
  return (
    <div className="max-w-3xl space-y-4">
      {link}
      <article aria-label="Certificate" className="rounded-3xl border-[10px] border-double border-primary/60 bg-card p-6 text-center shadow-card sm:p-12 print:shadow-none">
        <div className="flex justify-center"><Brand /></div>
        <Award aria-hidden className="mx-auto mt-6 size-16 text-amber" />
        <p className="mt-4 text-muted-foreground">Certificate of achievement presented to</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-brand-deep break-words sm:text-5xl">{child?.name}</h1>
        <p className="mt-6 text-2xl font-bold break-words">{award.title}</p>
        {award.remarks && <p className="mx-auto mt-2 max-w-md break-words">{award.remarks}</p>}
        <p className="mt-8 font-semibold">{state.centre.name}</p>
        <p className="text-muted-foreground">{formatLongDate(new Date(award.awardedAt))}, awarded by {award.awardedBy}</p>
        <p className="mt-6 text-sm font-bold text-destructive">Sample certificate from a prototype</p>
      </article>
      <PrintButton />
    </div>
  )
}
