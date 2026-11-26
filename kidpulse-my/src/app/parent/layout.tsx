import type { ReactNode } from 'react'
import { AppShell } from '@/components/app-shell'

export default function ParentLayout({ children }: { children: ReactNode }) {
  return <AppShell role="parent">{children}</AppShell>
}
