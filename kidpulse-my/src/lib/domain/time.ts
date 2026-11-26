const pad = (n: number) => String(n).padStart(2, '0')

/** Local calendar date as `YYYY-MM-DD` (never UTC: Malaysia is UTC+8). */
export function toDateKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

/** `real`, with its time of day replaced by a valid `HH:MM` override. */
export function resolveNow(real: Date, override: string | null): Date {
  const match = override?.match(/^([01]\d|2[0-3]):([0-5]\d)$/)
  if (!match) return real
  const result = new Date(real)
  result.setHours(Number(match[1]), Number(match[2]), 0, 0)
  return result
}

export function formatTime(d: Date): string {
  const hours = d.getHours()
  return `${hours % 12 || 12}:${pad(d.getMinutes())} ${hours < 12 ? 'AM' : 'PM'}`
}

export function formatRM(sen: number): string {
  return `RM ${(sen / 100).toFixed(2)}`
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export function greeting(d: Date): string {
  const hours = d.getHours()
  if (hours < 12) return 'Good morning'
  return hours < 19 ? 'Good afternoon' : 'Good evening'
}

export function formatMonth(d: Date): string {
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}

export function formatLongDate(d: Date): string {
  return `${WEEKDAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}
