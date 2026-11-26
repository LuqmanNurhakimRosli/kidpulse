import { EmptyState } from '@/components/page-header'
import { INCIDENT_TYPES } from '@/lib/domain/incidents'
import { formatLongDate, formatTime } from '@/lib/domain/time'
import type { Child, Incident } from '@/lib/domain/types'

export function IncidentList({ incidents, childList }: { incidents: Incident[]; childList: Child[] }) {
  if (incidents.length === 0) return <EmptyState>No incidents recorded.</EmptyState>
  return (
    <ul className="space-y-3">
      {incidents.map((incident) => {
        const at = new Date(incident.occurredAt)
        return (
          <li key={incident.id} className="space-y-2 rounded-2xl border bg-card p-4 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold">
                {childList.find((c) => c.id === incident.childId)?.name}: {INCIDENT_TYPES.find((t) => t.value === incident.type)?.label.toLowerCase()}
              </h3>
              <time dateTime={incident.occurredAt} className="text-sm text-muted-foreground">
                {formatLongDate(at)}, {formatTime(at)}
              </time>
            </div>
            <p className="break-words">{incident.description}</p>
            <p className="text-sm break-words text-muted-foreground"><strong>Action taken:</strong> {incident.actionTaken}</p>
          </li>
        )
      })}
    </ul>
  )
}
