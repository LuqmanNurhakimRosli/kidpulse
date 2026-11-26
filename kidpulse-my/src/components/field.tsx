import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'

/** A labelled form control with its error. Give the control `aria-describedby={`${id}-error`}`. */
export function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p id={`${id}-error`} className="text-sm font-semibold text-destructive">{error}</p>}
    </div>
  )
}

/** Props that connect a control to its `Field` error. */
export const fieldProps = (id: string, error: string | undefined) => ({
  id, 'aria-invalid': error ? true : undefined, 'aria-describedby': error ? `${id}-error` : undefined,
})
