'use client'

import { LoaderCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { QrFrame } from '@/components/qr-frame'
import { Button } from '@/components/ui/button'
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from '@/components/ui/dialog'
import { invoiceTotal, PAYMENT_ERRORS, payInvoice, type PaymentOutcome } from '@/lib/domain/billing'
import { formatRM, resolveNow } from '@/lib/domain/time'
import type { Invoice, PaymentMethod } from '@/lib/domain/types'
import { store } from '@/lib/store/browser-store'

const PROCESSING_MS = 1200
const METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'fpx', label: 'FPX online banking' },
  { value: 'duitnow', label: 'DuitNow QR' },
]
const OUTCOMES: { value: PaymentOutcome; label: string; message: string }[] = [
  { value: 'paid', label: 'Succeeds', message: 'Payment successful' },
  { value: 'pending', label: 'Stays pending', message: 'Payment is pending' },
  { value: 'failed', label: 'Fails', message: 'Payment failed' },
]

function Choices<T extends string>({ legend, name, value, options, onChange }: {
  legend: string; name: string; value: T; options: { value: T; label: string }[]; onChange: (v: T) => void
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-bold">{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 font-semibold has-checked:border-primary has-checked:bg-brand-soft">
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="size-4 accent-primary" />
          {o.label}
        </label>
      ))}
    </fieldset>
  )
}

function PayForm({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const [method, setMethod] = useState<PaymentMethod>('fpx')
  const [outcome, setOutcome] = useState<PaymentOutcome>('paid')
  const [processing, setProcessing] = useState(false)

  // Closing the dialog while "processing" unmounts this form and cancels the payment.
  useEffect(() => {
    if (!processing) return
    const timer = setTimeout(() => {
      const result = store.transact((s) => payInvoice(s, invoice.id, method, outcome, resolveNow(new Date(), s.clockOverride)))
      const message = result.ok ? OUTCOMES.find((o) => o.value === outcome)!.message : PAYMENT_ERRORS[result.error]
      if (result.ok && outcome !== 'failed') toast.success(message)
      else toast.error(message)
      onClose()
    }, PROCESSING_MS)
    return () => clearTimeout(timer)
  }, [processing, invoice.id, method, outcome, onClose])

  if (processing) {
    return (
      <p role="status" className="flex flex-col items-center gap-3 py-8 font-semibold">
        <LoaderCircle aria-hidden className="size-10 animate-spin text-primary" />
        Processing the simulated payment…
      </p>
    )
  }
  return (
    <div className="space-y-4">
      <Choices legend="Pay with" name="method" value={method} options={METHODS} onChange={setMethod} />
      {method === 'duitnow' && (
        <div className="space-y-2 text-center">
          <QrFrame />
          <p className="text-sm text-muted-foreground">Sample code. It cannot be scanned by a bank app.</p>
        </div>
      )}
      <Choices legend="Demo result" name="outcome" value={outcome} options={OUTCOMES} onChange={setOutcome} />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={() => setProcessing(true)}>Pay now</Button>
      </div>
    </div>
  )
}

export function PayDialog({ invoice, onClose }: { invoice: Invoice | undefined; onClose: () => void }) {
  return (
    <Dialog open={Boolean(invoice)} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-md">
        {invoice && (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-extrabold">Pay {formatRM(invoiceTotal(invoice))}</DialogTitle>
              <DialogDescription>Simulated payment. No money moves.</DialogDescription>
            </DialogHeader>
            <PayForm key={invoice.id} invoice={invoice} onClose={onClose} />
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
