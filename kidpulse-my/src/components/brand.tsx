/** KidPulse MY mark: a heartbeat line inside a rounded square. */
export function Brand({ inverted = false }: { inverted?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg aria-hidden width="36" height="36" viewBox="0 0 36 36">
        <rect width="36" height="36" rx="11" fill={inverted ? '#FFFFFF' : '#245B9E'} />
        <path d="M6 19h6l3-8 6 15 3-7h6" fill="none" stroke={inverted ? '#245B9E' : '#FFFFFF'} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={`text-lg font-extrabold tracking-tight ${inverted ? 'text-white' : 'text-brand-deep'}`}>KidPulse MY</span>
    </span>
  )
}
