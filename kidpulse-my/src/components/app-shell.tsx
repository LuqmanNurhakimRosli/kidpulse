'use client'

import {
  Award, CalendarCheck, ClipboardCheck, ClipboardPlus, House, LayoutGrid, Settings, UserRound, Users, Wallet,
  type LucideIcon,
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { Brand } from '@/components/brand'
import { DemoBar } from '@/components/demo-bar'
import { Toaster } from '@/components/ui/sonner'

export type PortalRole = 'admin' | 'teacher' | 'parent'
interface NavItem { href: string; label: string; icon: LucideIcon }

const NAV: Record<PortalRole, NavItem[]> = {
  admin: [
    { href: '/admin', label: 'Overview', icon: LayoutGrid },
    { href: '/admin/children', label: 'Children', icon: Users },
    { href: '/admin/registrations', label: 'Registrations', icon: ClipboardCheck },
    { href: '/admin/attendance', label: 'Attendance', icon: CalendarCheck },
    { href: '/admin/billing', label: 'Billing', icon: Wallet },
    { href: '/admin/achievements', label: 'Achievements', icon: Award },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ],
  teacher: [
    { href: '/teacher', label: 'My Classroom', icon: LayoutGrid },
    { href: '/teacher/attendance', label: 'Attendance', icon: CalendarCheck },
    { href: '/teacher/children', label: 'Child Profiles', icon: Users },
    { href: '/teacher/achievements', label: 'Achievements', icon: Award },
    { href: '/teacher/incidents', label: 'Incidents', icon: ClipboardPlus },
  ],
  parent: [
    { href: '/parent', label: 'Home', icon: House },
    { href: '/parent/attendance', label: 'Attendance', icon: CalendarCheck },
    { href: '/parent/payments', label: 'Payments', icon: Wallet },
    { href: '/parent/achievements', label: 'Achievements', icon: Award },
    { href: '/parent/profile', label: 'Profile', icon: UserRound },
  ],
}

const ROLES = [
  { href: '/admin', label: 'Admin' },
  { href: '/teacher', label: 'Teacher' },
  { href: '/parent', label: 'Parent' },
  { href: '/kiosk', label: 'Kiosk' },
]

export function AppShell({ role, children }: { role: PortalRole; children: ReactNode }) {
  const pathname = usePathname()
  const nav = NAV[role]
  // Parents mostly use phones: keep their pages in a narrow, readable column.
  const width = role === 'parent' ? 'max-w-3xl' : 'max-w-none'
  const home = `/${role}`
  const isCurrent = (href: string) => (href === home ? pathname === home : pathname.startsWith(href))

  return (
    <div className="flex min-h-dvh flex-col">
      <DemoBar />
      <header className="border-b bg-card print:hidden">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link href="/" aria-label="KidPulse MY home"><Brand /></Link>
          <nav aria-label="Switch role" className="flex w-full gap-1 rounded-xl bg-muted p-1 sm:w-auto">
            {ROLES.map((r) => (
              <Link
                key={r.href}
                href={r.href}
                aria-current={r.href === home ? 'page' : undefined}
                className="flex min-h-11 flex-1 items-center justify-center rounded-lg px-4 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-primary aria-[current=page]:shadow-sm"
              >
                {r.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1440px] flex-1">
        <nav
          aria-label="Portal"
          className="fixed inset-x-0 bottom-0 z-40 flex overflow-x-auto border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:static lg:w-60 lg:shrink-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:border-t-0 lg:border-r lg:bg-transparent lg:p-4 print:hidden"
        >
          {nav.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={isCurrent(href) ? 'page' : undefined}
              className="flex min-h-16 min-w-[4.75rem] flex-1 flex-col items-center justify-center gap-1 px-1 text-center text-[0.7rem] leading-tight font-semibold text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-primary lg:min-h-12 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-sm lg:aria-[current=page]:bg-brand-soft"
            >
              <Icon aria-hidden className="size-5" />
              {label}
            </Link>
          ))}
        </nav>
        <main className="min-w-0 flex-1 px-4 py-6 pb-28 sm:px-6 lg:px-8 lg:pb-10">
          <div className={width}>{children}</div>
        </main>
      </div>
      <Toaster position="top-center" />
    </div>
  )
}
