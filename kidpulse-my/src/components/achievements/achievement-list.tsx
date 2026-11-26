import { Award } from 'lucide-react'
import Link from 'next/link'
import { EmptyState } from '@/components/page-header'
import { Pill } from '@/components/pill'
import { buttonVariants } from '@/components/ui/button'
import { ACHIEVEMENT_CATEGORIES } from '@/lib/domain/achievements'
import { formatLongDate } from '@/lib/domain/time'
import type { Achievement, Child } from '@/lib/domain/types'

interface Props {
  achievements: Achievement[]
  childList: Child[]
  /** Certificate route of the current portal, e.g. `/parent/certificates`. */
  certificateBase: string
}

export function AchievementList({ achievements, childList, certificateBase }: Props) {
  if (achievements.length === 0) return <EmptyState>No achievements yet.</EmptyState>
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {[...achievements].sort((a, b) => b.awardedAt.localeCompare(a.awardedAt)).map((a) => {
        const name = childList.find((c) => c.id === a.childId)?.name
        return (
          <li key={a.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-card">
            <div className="flex items-start gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-warning-soft text-warning">
                <Award aria-hidden className="size-6" />
              </span>
              <div className="min-w-0 space-y-1">
                <h3 className="font-bold break-words">{a.title}</h3>
                <p className="text-sm text-muted-foreground">{name}, {formatLongDate(new Date(a.awardedAt))}</p>
                <Pill tone="info">{ACHIEVEMENT_CATEGORIES.find((c) => c.value === a.category)?.label}</Pill>
              </div>
            </div>
            {a.remarks && <p className="text-sm break-words">{a.remarks}</p>}
            <Link
              href={`${certificateBase}/${a.id}`}
              aria-label={`Certificate: ${a.title}, ${name}`}
              className={`mt-auto ${buttonVariants({ variant: 'secondary' })}`}
            >
              View certificate
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
