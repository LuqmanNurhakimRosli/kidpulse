import { Award, CalendarCheck, ClipboardCheck, Megaphone, Wallet, type LucideIcon } from 'lucide-react'
import { EmptyState } from '@/components/page-header'
import type { Activity, ActivityKind } from '@/lib/domain/activity'
import { formatShortDate, formatTime } from '@/lib/domain/time'

const ICONS: Record<ActivityKind, LucideIcon> = {
  attendance: CalendarCheck, payment: Wallet, achievement: Award, announcement: Megaphone, registration: ClipboardCheck,
}

export function ActivityList({ items, unreadSince }: { items: Activity[]; unreadSince?: string | null }) {
  if (items.length === 0) return <EmptyState>Nothing has happened yet.</EmptyState>
  return (
    <ul className="divide-y rounded-2xl border bg-card shadow-card">
      {items.map((item) => {
        const Icon = ICONS[item.kind]
        const at = new Date(item.at)
        const unread = unreadSince !== undefined && (unreadSince === null || item.at > unreadSince)
        return (
          <li key={item.id} className="flex gap-3 p-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-primary">
              <Icon aria-hidden className="size-5" />
            </span>
            <div className="min-w-0">
              <p className={`break-words ${unread ? 'font-bold' : ''}`}>{item.text}</p>
              <p className="text-sm text-muted-foreground">
                <time dateTime={item.at}>{formatShortDate(at)}, {formatTime(at)}</time>
                {unread && <span className="ml-2 font-bold text-primary">New</span>}
              </p>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
