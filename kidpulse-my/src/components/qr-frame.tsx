/** A drawing that looks like a QR code. It encodes nothing. */
export function QrFrame({ scanning = false }: { scanning?: boolean }) {
  const finder = (x: number, y: number) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
      <rect width="7" height="7" rx="1.5" />
      <rect x="1" y="1" width="5" height="5" rx="1" fill="#fff" />
      <rect x="2" y="2" width="3" height="3" rx="0.5" />
    </g>
  )
  const cells = Array.from({ length: 21 * 21 }, (_, i) => [i % 21, Math.floor(i / 21)])
    .filter(([x, y]) => !((x < 8 && (y < 8 || y > 12)) || (x > 12 && y < 8)) && (x * 7 + y * 11 + x * y) % 3 === 0)
  return (
    <div className="relative mx-auto w-40 overflow-hidden rounded-2xl border-4 border-primary bg-white p-3">
      <svg aria-hidden viewBox="0 0 21 21" className="w-full fill-brand-deep">
        {cells.map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />)}
        {[finder(0, 0), finder(14, 0), finder(0, 14)]}
      </svg>
      {scanning && <span aria-hidden className="scan-line absolute inset-x-2 top-2 h-0.5 rounded-full bg-teal" />}
    </div>
  )
}
