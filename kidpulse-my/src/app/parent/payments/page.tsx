'use client'

import Link from 'next/link'
import { useCallback, useState } from 'react'
import { InvoiceLines } from '@/components/billing/invoice-lines'
import { InvoiceStatusPill } from '@/components/billing/invoice-status'
import { PayDialog } from '@/components/billing/pay-dialog'
import { EmptyState, PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { ChildSwitcher, parentChildren } from '@/components/parent/child-switcher'
import { Button, buttonVariants } from '@/components/ui/button'
import { useAppState } from '@/hooks/use-app-state'
import { CATEGORY_LABELS, invoiceTotal, isOpen, outstandingSen } from '@/lib/domain/billing'
import { formatMonth, formatRM, fromDateKey } from '@/lib/domain/time'

export default function PaymentsPage() {
  const state = useAppState()
  const [payingId, setPayingId] = useState<string | null>(null)
  const closeDialog = useCallback(() => setPayingId(null), [])
  if (!state) return <PageLoading />

  const { active } = parentChildren(state)
  const invoices = state.invoices
    .filter((i) => i.childId === active?.id)
    .sort((a, b) => Number(a.status === 'paid') - Number(b.status === 'paid') || b.issuedOn.localeCompare(a.issuedOn))

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="Fees and receipts. All payments are simulated." />
      <ChildSwitcher state={state} />
      <p className="rounded-3xl bg-brand-deep p-6 text-white">
        <span className="block text-sm text-white/80">Still to be received for {active?.name}</span>
        <span className="text-4xl font-extrabold tabular-nums">{formatRM(outstandingSen(invoices))}</span>
      </p>
      {invoices.length === 0 ? (
        <EmptyState>No invoices yet.</EmptyState>
      ) : (
        <div className="space-y-4">
          {invoices.map((invoice) => {
            const label = CATEGORY_LABELS[invoice.category]
            const total = formatRM(invoiceTotal(invoice))
            return (
              <article key={invoice.id} aria-label={label} className="space-y-3 rounded-2xl border bg-card p-4 shadow-card">
                <header className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-bold">{label}</h2>
                    <p className="text-sm text-muted-foreground">{formatMonth(fromDateKey(`${invoice.month}-01`))}</p>
                  </div>
                  <InvoiceStatusPill status={invoice.status} />
                </header>
                <InvoiceLines invoice={invoice} />
                <p className="flex justify-between border-t pt-3 text-lg font-extrabold"><span>Total</span><span>{total}</span></p>
                {invoice.status === 'failed' && (
                  <p className="text-sm font-semibold text-destructive">The payment did not go through. Nothing was charged.</p>
                )}
                {invoice.status === 'pending' && (
                  <p className="text-sm font-semibold text-primary">Waiting for confirmation. The centre will update this invoice.</p>
                )}
                {isOpen(invoice) && (
                  <Button size="lg" className="w-full" onClick={() => setPayingId(invoice.id)}>
                    {invoice.status === 'failed' ? 'Retry' : 'Pay'} {total}
                  </Button>
                )}
                {invoice.status === 'paid' && (
                  <Link href={`/parent/receipts/${invoice.id}`} className={`w-full ${buttonVariants({ variant: 'outline', size: 'lg' })}`}>
                    View receipt
                  </Link>
                )}
              </article>
            )
          })}
        </div>
      )}
      <PayDialog invoice={state.invoices.find((i) => i.id === payingId && isOpen(i))} onClose={closeDialog} />
    </div>
  )
}
