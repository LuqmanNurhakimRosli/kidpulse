'use client'

import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'

/** The browser's print dialog also offers "Save as PDF". */
export function PrintButton() {
  return (
    <Button size="lg" className="print:hidden" onClick={() => window.print()}>
      <Printer aria-hidden /> Print or save as PDF
    </Button>
  )
}
