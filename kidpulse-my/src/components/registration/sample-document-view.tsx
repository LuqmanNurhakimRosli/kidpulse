import { maskId, type SampleDocument } from '@/lib/domain/registration'
import { formatLongDate, fromDateKey } from '@/lib/domain/time'

/** An obviously invented page for the demo. It copies no real certificate. */
export function SampleDocumentView({ document, showNumber = false }: { document: SampleDocument; showNumber?: boolean }) {
  const { childName, mykid, dateOfBirth, guardianName } = document.printed
  const rows = [
    ['Child', childName],
    ['Demo number', showNumber ? mykid : maskId(mykid)],
    ['Born', formatLongDate(fromDateKey(dateOfBirth))],
    ['Parent or guardian', guardianName],
  ]
  return (
    <figure className="relative overflow-hidden rounded-xl border-2 border-dashed border-primary/40 bg-white p-6">
      <p aria-hidden className="pointer-events-none absolute inset-0 flex -rotate-[24deg] items-center justify-center text-6xl font-extrabold text-primary/10">
        SAMPLE
      </p>
      <figcaption className="mb-5 border-b pb-3">
        <p className="text-lg font-extrabold">Demo birth record</p>
        <p className="text-sm font-bold text-destructive">Sample, not a real document</p>
      </figcaption>
      <dl className="space-y-3">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="font-semibold break-words">{value}</dd>
          </div>
        ))}
      </dl>
    </figure>
  )
}
