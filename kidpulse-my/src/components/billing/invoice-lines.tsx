import { formatRM, formatShortDate, fromDateKey } from '@/lib/domain/time'
import type { Invoice } from '@/lib/domain/types'

export function InvoiceLines({ invoice }: { invoice: Invoice }) {
  return (
    <ul className="divide-y text-sm">
      {invoice.lines.map((line) => (
        <li key={`${line.date}-${line.description}`} className="flex justify-between gap-3 py-2">
          <span>
            {line.description}
            <span className="block text-muted-foreground">{formatShortDate(fromDateKey(line.date))}</span>
          </span>
          <span className="shrink-0 font-semibold tabular-nums">{formatRM(line.amountSen)}</span>
        </li>
      ))}
    </ul>
  )
}
