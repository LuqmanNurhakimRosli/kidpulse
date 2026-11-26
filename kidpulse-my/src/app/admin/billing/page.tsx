'use client'

import Link from 'next/link'
import { useState } from 'react'
import { toast } from 'sonner'
import { InvoiceLines } from '@/components/billing/invoice-lines'
import { INVOICE_STATUS, InvoiceStatusPill } from '@/components/billing/invoice-status'
import { EmptyState, PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAppState } from '@/hooks/use-app-state'
import {
  CATEGORY_LABELS, invoiceTotal, outstandingSen, PAYMENT_ERRORS, payInvoice, resolvePayment, type PaymentResult,
} from '@/lib/domain/billing'
import { formatRM, resolveNow } from '@/lib/domain/time'
import type { AppState, Invoice, InvoiceStatus } from '@/lib/domain/types'
import { store } from '@/lib/store/browser-store'

type Filter = InvoiceStatus | 'all'
const TABS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  ...(Object.keys(INVOICE_STATUS) as InvoiceStatus[]).map((value) => ({ value, label: INVOICE_STATUS[value].label })),
]

function run(change: (s: AppState, at: Date) => PaymentResult, message: string) {
  const result = store.transact((s) => change(s, resolveNow(new Date(), s.clockOverride)))
  if (result.ok) toast.success(message)
  else toast.error(PAYMENT_ERRORS[result.error])
}

function Actions({ invoice, name }: { invoice: Invoice; name: string }) {
  const subject = `${name}, ${CATEGORY_LABELS[invoice.category]}`
  if (invoice.status === 'paid') {
    return (
      <Link href={`/admin/receipts/${invoice.id}`} aria-label={`Receipt: ${subject}`} className={buttonVariants({ variant: 'outline' })}>
        Receipt
      </Link>
    )
  }
  if (invoice.status === 'pending') {
    return (
      <>
        <Button aria-label={`Mark paid: ${subject}`} onClick={() => run((s, at) => resolvePayment(s, invoice.id, 'paid', at), 'Payment confirmed')}>
          Mark paid
        </Button>
        <Button variant="outline" aria-label={`Mark failed: ${subject}`} onClick={() => run((s, at) => resolvePayment(s, invoice.id, 'failed', at), 'Marked as failed')}>
          Mark failed
        </Button>
      </>
    )
  }
  return (
    <Button variant="secondary" aria-label={`Record cash: ${subject}`} onClick={() => run((s, at) => payInvoice(s, invoice.id, 'cash', 'paid', at), 'Cash payment recorded')}>
      Record cash
    </Button>
  )
}

export default function BillingPage() {
  const state = useAppState()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  if (!state) return <PageLoading />

  const name = (id: string) => state.children.find((c) => c.id === id)?.name ?? 'Unknown child'
  const total = (status: InvoiceStatus) =>
    formatRM(state.invoices.filter((i) => i.status === status).reduce((sum, i) => sum + invoiceTotal(i), 0))
  const needle = query.trim().toLowerCase()
  const visible = state.invoices
    .filter((i) => (filter === 'all' || i.status === filter) && name(i.childId).toLowerCase().includes(needle))
    .sort((a, b) => Number(a.status === 'paid') - Number(b.status === 'paid') || name(a.childId).localeCompare(name(b.childId)))

  const totals = [
    { id: 'outstanding', label: 'Outstanding', value: formatRM(outstandingSen(state.invoices)) },
    { id: 'collected', label: 'Collected', value: total('paid') },
    { id: 'pending', label: 'Pending', value: total('pending') },
    { id: 'failed', label: 'Failed', value: total('failed') },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Billing" description="Fees, late pick-up charges and payments. All payments are simulated." />
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border xl:grid-cols-4">
        {totals.map((t) => (
          <div key={t.id} data-testid={`billing-${t.id}`} className="flex flex-col-reverse bg-card p-4">
            <dt className="text-sm font-semibold text-muted-foreground">{t.label}</dt>
            <dd className="text-2xl font-extrabold tabular-nums">{t.value}</dd>
          </div>
        ))}
      </dl>
      <div className="max-w-sm space-y-1">
        <Label htmlFor="billing-search">Search by child</Label>
        <Input id="billing-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="bg-card" />
      </div>
      <Tabs value={filter} onValueChange={(value) => setFilter(value as Filter)}>
        <div className="max-w-full overflow-x-auto">
          <TabsList aria-label="Filter by status">
            {TABS.map((t) => <TabsTrigger key={t.value} value={t.value}>{t.label}</TabsTrigger>)}
          </TabsList>
        </div>
        <TabsContent value={filter} className="pt-2">
          {visible.length === 0 ? (
            <EmptyState>No invoices here.</EmptyState>
          ) : (
            <ul className="space-y-3">
              {visible.map((invoice) => (
                <li key={invoice.id} className="grid gap-3 rounded-2xl border bg-card p-4 shadow-card md:grid-cols-[12rem_1fr_auto] md:items-start">
                  <div className="space-y-1">
                    <p className="font-bold">{name(invoice.childId)}</p>
                    <p className="text-sm text-muted-foreground">{CATEGORY_LABELS[invoice.category]}</p>
                    <InvoiceStatusPill status={invoice.status} />
                  </div>
                  <InvoiceLines invoice={invoice} />
                  <div className="flex flex-wrap items-center gap-2 md:flex-col md:items-end">
                    <p className="mr-auto text-xl font-extrabold tabular-nums md:mr-0">{formatRM(invoiceTotal(invoice))}</p>
                    <Actions invoice={invoice} name={name(invoice.childId)} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
