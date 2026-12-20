/** Small abstract illustrations for the gallery cards, drawn in SVG so they stay crisp and light. */
export function CardVisual({ kind }: { kind: 'grid' | 'cone' | 'bars' | 'ribbon' | 'spectrum' }) {
  switch (kind) {
    case 'grid':
      // A Bayer-like pixel mosaic.
      return (
        <svg viewBox="0 0 120 80" className="viz">
          {Array.from({ length: 8 * 12 }, (_, i) => {
            const x = i % 12
            const y = Math.floor(i / 12)
            const c = (x + y) % 2 === 0 ? 'var(--viz-a)' : y % 2 ? 'var(--viz-b)' : 'var(--viz-c)'
            return (
              <rect
                key={i}
                x={x * 10 + 1}
                y={y * 10 + 1}
                width="8"
                height="8"
                rx="1.5"
                fill={c}
                opacity={0.25 + ((x * 7 + y * 3) % 10) / 14}
              />
            )
          })}
        </svg>
      )
    case 'cone':
      return (
        <svg viewBox="0 0 120 80" className="viz">
          <path d="M14 40 L112 6 L112 74 Z" fill="url(#cone)" />
          <path
            d="M14 40 L112 6 M14 40 L112 74"
            stroke="var(--accent)"
            strokeWidth="0.8"
            fill="none"
          />
          <circle cx="14" cy="40" r="4" fill="var(--text)" />
          <path d="M40 31 A28 28 0 0 1 40 49" stroke="var(--muted)" strokeWidth="0.8" fill="none" />
          <text x="46" y="43" className="viz__label">
            62.2°
          </text>
          <defs>
            <linearGradient id="cone" x1="0" x2="1">
              <stop offset="0" stopColor="var(--accent)" stopOpacity="0.5" />
              <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      )
    case 'bars':
      return (
        <svg viewBox="0 0 120 80" className="viz">
          {[
            { w: 47, l: '1080p' },
            { w: 41, l: '1232p' },
            { w: 206, l: '480p' },
          ].map((b, i) => (
            <g key={b.l} transform={`translate(0 ${12 + i * 22})`}>
              <text x="0" y="9" className="viz__label">
                {b.l}
              </text>
              <rect
                x="30"
                y="1"
                width={(b.w / 206) * 86}
                height="10"
                rx="2"
                fill={i === 2 ? 'var(--accent)' : 'var(--viz-a)'}
              />
            </g>
          ))}
        </svg>
      )
    case 'ribbon':
      return (
        <svg viewBox="0 0 120 80" className="viz">
          <path
            d="M6 60 C40 60 40 20 76 20 L114 20"
            stroke="var(--viz-b)"
            strokeWidth="22"
            fill="none"
            strokeLinecap="square"
            opacity="0.5"
          />
          {Array.from({ length: 7 }, (_, i) => (
            <path
              key={i}
              d={`M6 ${51 + i * 3} C40 ${51 + i * 3} 40 ${11 + i * 3} 76 ${11 + i * 3} L114 ${11 + i * 3}`}
              stroke="var(--gold)"
              strokeWidth="0.8"
              fill="none"
            />
          ))}
        </svg>
      )
    case 'spectrum':
      return (
        <svg viewBox="0 0 120 80" className="viz">
          <defs>
            <linearGradient id="spec" x1="0" x2="1">
              <stop offset="0" stopColor="#5b6cff" />
              <stop offset="0.35" stopColor="#3fd0a0" />
              <stop offset="0.6" stopColor="#ffd23f" />
              <stop offset="0.8" stopColor="#ff3d6e" />
              <stop offset="1" stopColor="#5a0d1f" />
            </linearGradient>
          </defs>
          <rect x="6" y="30" width="108" height="20" rx="3" fill="url(#spec)" />
          <rect
            x="84"
            y="24"
            width="30"
            height="32"
            rx="3"
            fill="none"
            stroke="var(--text)"
            strokeDasharray="3 3"
          />
          <text x="84" y="68" className="viz__label">
            IR
          </text>
        </svg>
      )
  }
}
