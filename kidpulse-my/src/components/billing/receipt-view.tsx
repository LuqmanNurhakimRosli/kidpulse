'use client'

import { useParams } from 'next/navigation'
import { BackLink } from '@/components/back-link'
import { InvoiceLines } from '@/components/billing/invoice-lines'
import { Brand } from '@/components/brand'
import { PageHeader } from '@/components/page-header'
import { PageLoading } from '@/components/page-loading'
import { PrintButton } from '@/components/print-button'
import { useAppState } from '@/hooks/use-app-state'
import { CATEGORY_LABELS, invoiceTotal, receiptNumber } from '@/lib/domain/billing'
import { formatLongDate, formatRM, formatTime } from '@/lib/domain/time'

const METHODS = { fpx: 'FPX online banking', duitnow: 'DuitNow QR', cash: 'Cash' }

/** A printable receipt. With `ownOnly`, other families' invoices are treated as missing. */
export function ReceiptView({ back, ownOnly = false }: { back: string; ownOnly?: boolean }) {
  const { id } = useParams<{ id: string }>()
  const state = useAppState()
  if (!state) return <PageLoading />

  const invoice = state.invoices.find((i) => i.id === id && (!ownOnly || state.parentChildIds.includes(i.childId)))
  const link = <BackLink href={back}>Back to invoices</BackLink>
  if (!invoice || invoice.status !== 'paid' || !invoice.paidAt) {
    return (
      <div className="space-y-4">
        {link}
        <PageHeader
          title={invoice ? 'No receipt yet' : 'Receipt not found'}
          description={invoice ? 'A receipt appears once the invoice is paid.' : 'There is no such receipt in this account.'}
        />
      </div>
    )
  }

  const child = state.children.find((c) => c.id === invoice.childId)
  const paid = new Date(invoice.paidAt)
  return (
    <div className="max-w-2xl space-y-4">
      {link}
      <article aria-label="Receipt" className="space-y-5 rounded-2xl border bg-card p-6 shadow-card print:border-0 print:shadow-none">
        <header className="flex flex-wrap items-start justify-between gap-3 border-b pb-4">
          <Brand />
          <p className="text-sm font-bold text-destructive">Sample receipt. No money was moved.</p>
        </header>
        <div>
          <h1 className="text-2xl font-extrabold">Receipt {receiptNumber(invoice)}</h1>
          <p className="text-muted-foreground">{state.centre.name}</p>
        </div>
        <dl className="grid gap-3 sm:grid-cols-2">
          {[
            ['Child', child?.name],
            ['For', CATEGORY_LABELS[invoice.category]],
            ['Paid on', `${formatLongDate(paid)}, ${formatTime(paid)}`],
            ['Method', METHODS[invoice.method ?? 'cash']],
          ].map(([label, value]) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        <InvoiceLines invoice={invoice} />
        <p className="flex justify-between border-t pt-4 text-xl font-extrabold">
          <span>Total paid</span>
          <span>{formatRM(invoiceTotal(invoice))}</span>
        </p>
      </article>
      <PrintButton />
    </div>
  )
}
