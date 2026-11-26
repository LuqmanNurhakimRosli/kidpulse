'use client'

import { Baby, Building2, GraduationCap, TabletSmartphone } from 'lucide-react'
import Link from 'next/link'
import { Brand } from '@/components/brand'
import { PresenceStrip } from '@/components/presence-strip'
import { useAppState } from '@/hooks/use-app-state'
import { useNow } from '@/hooks/use-now'
import { countByStatus } from '@/lib/domain/attendance'
import { toDateKey } from '@/lib/domain/time'

const ENTRIES = [
  { href: '/admin', title: 'Demo as Centre Admin', text: 'Attendance, registrations, billing and settings', icon: Building2 },
  { href: '/teacher', title: 'Demo as Teacher', text: 'Classroom roster, check-in and incidents', icon: GraduationCap },
  { href: '/parent', title: 'Demo as Parent', text: 'Your child today, invoices and achievements', icon: Baby },
  { href: '/kiosk', title: 'Open Attendance Kiosk', text: 'Front desk tablet for arrivals and pick-ups', icon: TabletSmartphone },
]

function LivePresence() {
  const state = useAppState()
  const now = useNow()
  if (!state || !now) return <div className="h-24" />
  const counts = countByStatus(state, state.children.map((c) => c.id), toDateKey(now))
  return (
    <div className="space-y-3">
      <p className="text-white/85">
        <strong className="text-2xl font-extrabold text-white">{counts.checked_in} of {state.children.length}</strong>{' '}
        children are at {state.centre.name} right now.
      </p>
      <div className="rounded-full bg-white/95 p-1.5"><PresenceStrip counts={counts} tall /></div>
    </div>
  )
}

export default function HomePage() {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section className="flex flex-col justify-between gap-12 bg-brand-deep p-6 text-white sm:p-10 lg:p-14">
        <Brand inverted />
        <div className="max-w-xl space-y-5">
          <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight sm:text-5xl">A connected childcare experience</h1>
          <p className="max-w-md text-lg text-white/80">
            One shared picture of the day for centre admins, teachers and parents of TASKA and TADIKA centres.
          </p>
        </div>
        <LivePresence />
      </section>
      <section className="flex flex-col justify-center gap-3 p-6 sm:p-10 lg:p-14">
        <h2 className="text-xl font-bold">Choose how to explore</h2>
        <ul className="space-y-3">
          {ENTRIES.map(({ href, title, text, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex min-h-20 items-center gap-4 rounded-2xl border bg-card p-4 shadow-card transition-transform duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lift"
              >
                <span className="flex size-12 items-center justify-center rounded-xl bg-brand-soft text-primary">
                  <Icon aria-hidden className="size-6" />
                </span>
                <span>
                  <span className="block font-bold">{title}</span>
                  <span className="block text-sm text-muted-foreground">{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          Prototype only. Login, scanning, payments and document reading are simulated.
        </p>
      </section>
    </main>
  )
}
