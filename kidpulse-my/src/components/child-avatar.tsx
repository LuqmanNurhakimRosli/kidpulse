const BACKDROPS = ['#CFE3FF', '#C9EFE4', '#FFE3AE', '#FFD6D2', '#E3DAFB', '#D3EBC4']
const SKINS = ['#F6CFA8', '#E9B48A', '#D79A6E', '#B87A52']
const HAIRS = ['#231A16', '#3A261C', '#5A3A24']
const SHIRTS = ['#245B9E', '#16A085', '#E59A1F', '#C4565B', '#6C5BB7']

const STYLES = [
  // short crop
  <path key="crop" d="M16 29c0-11 7-18 16-18s16 7 16 18c-4-6-9-8-16-8s-12 2-16 8Z" />,
  // curls
  <g key="curls">
    {[[19, 22], [26, 16], [35, 15], [43, 20], [47, 28], [17, 30]].map(([cx, cy]) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="7" />
    ))}
  </g>,
  // bob
  <path key="bob" d="M13 44V29c0-12 8-19 19-19s19 7 19 19v15h-6V29c-8 0-17-3-20-8-2 4-4 6-6 7v16h-6Z" />,
  // two buns
  <g key="buns">
    <circle cx="17" cy="17" r="7" />
    <circle cx="47" cy="17" r="7" />
    <path d="M16 29c0-11 7-17 16-17s16 6 16 17c-6-3-9-9-10-11-4 6-14 10-22 11Z" />
  </g>,
  // side parting
  <path key="part" d="M15 32c-2-13 6-21 17-21 12 0 19 8 17 21-3-4-4-8-5-11-8 5-20 3-23 1-3 3-5 6-6 10Z" />,
]

function hash(text: string): number {
  let value = 2166136261
  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16777619)
  return value >>> 0
}

const pick = <T,>(list: T[], seed: number, shift: number) => list[(seed >>> shift) % list.length]

/** A drawn face, always the same for the same child. Decorative: show the name beside it. */
export function ChildAvatar({ childId, size = 56, className }: { childId: string; size?: number; className?: string }) {
  const seed = hash(childId)
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 64 64" className={`shrink-0 rounded-full ${className ?? ''}`}>
      <rect width="64" height="64" fill={pick(BACKDROPS, seed, 0)} />
      <path d="M10 64c1-12 10-18 22-18s21 6 22 18Z" fill={pick(SHIRTS, seed, 4)} />
      <circle cx="32" cy="32" r="16" fill={pick(SKINS, seed, 8)} />
      <g fill={pick(HAIRS, seed, 12)}>{pick(STYLES, seed, 16)}</g>
      <circle cx="26" cy="33" r="2.1" fill="#1C1714" />
      <circle cx="38" cy="33" r="2.1" fill="#1C1714" />
      <circle cx="22.5" cy="38" r="2.6" fill="#E8776F" opacity="0.35" />
      <circle cx="41.5" cy="38" r="2.6" fill="#E8776F" opacity="0.35" />
      <path d="M27.5 39.5c2.5 3 6.500 3 9 0" fill="none" stroke="#1C1714" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
