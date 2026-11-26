import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export function BackLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary print:hidden">
      <ArrowLeft aria-hidden className="size-4" /> {children}
    </Link>
  )
}
