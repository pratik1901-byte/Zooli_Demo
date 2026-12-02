type P = { size?: number; className?: string }

export function SparkIcon({ size = 32, className, dim }: P & { dim?: boolean }) {
  const id = `sg${dim ? 'd' : ''}`
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dim ? '#d8d2c4' : '#fff07a'} />
          <stop offset="1" stopColor={dim ? '#a9a194' : '#ffb300'} />
        </linearGradient>
      </defs>
      <path
        d="M32 4 L40.5 22.5 L60 24.6 L45.3 38 L49.6 58 L32 47.8 L14.4 58 L18.7 38 L4 24.6 L23.5 22.5 Z"
        fill={`url(#${id})`}
        stroke={dim ? '#8d8576' : '#c67c00'}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path d="M24 26 Q28 18 32 13" stroke="#fff" strokeOpacity={dim ? 0.3 : 0.75} strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function ZingIcon({ size = 32, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id="gemg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b6f3ff" />
          <stop offset="0.5" stopColor="#3cc8f0" />
          <stop offset="1" stopColor="#1977c9" />
        </linearGradient>
      </defs>
      <path d="M16 8 H48 L60 24 L32 58 L4 24 Z" fill="url(#gemg)" stroke="#0f5b9e" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M4 24 H60 M16 8 L24 24 L32 58 L40 24 L48 8 M24 24 L32 8 L40 24" stroke="#0f5b9e" strokeWidth="2" strokeOpacity="0.55" fill="none" strokeLinejoin="round" />
      <path d="M14 22 L20 12" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.85" />
    </svg>
  )
}

/** Wings — one day of learning for every feather. */
export function WingIcon({ size = 32, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id="wingg" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff3d0" />
          <stop offset="0.55" stopColor="#ffd54f" />
          <stop offset="1" stopColor="#e8902a" />
        </linearGradient>
      </defs>
      {[0, 1, 2, 3].map((i) => (
        <ellipse
          key={i}
          cx={40 - i * 8}
          cy={26 + i * 7}
          rx={19 - i * 1.5}
          ry="6.4"
          fill={i % 2 ? '#f6d596' : '#ffe6ad'}
          stroke="#a8742a"
          strokeWidth="2"
          transform={`rotate(${22 + i * 7} ${40 - i * 8} ${26 + i * 7})`}
        />
      ))}
      <path
        d="M57 9 C38 10 16 22 7 44 C19 46 33 42 43 33 C51 26 56 18 57 9 Z"
        fill="url(#wingg)"
        stroke="#a8742a"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      <path d="M50 15 C40 20 28 28 18 39" stroke="#fff" strokeOpacity="0.8" strokeWidth="3.4" fill="none" strokeLinecap="round" />
      <path d="M44 18 q3 9 -1 17 M35 25 q3 8 -1 15" stroke="#c9881f" strokeWidth="2.4" fill="none" strokeLinecap="round" opacity="0.7" />
    </svg>
  )
}

export function BadgeIcon({ size = 32, className, color = '#ff8a3d' }: P & { color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M20 36 L12 60 L22 55 L27 63 L32 42 Z" fill="#e2445c" stroke="#8f1f33" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M44 36 L52 60 L42 55 L37 63 L32 42 Z" fill="#33aaf0" stroke="#145e93" strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="32" cy="26" r="21" fill="#ffc21a" stroke="#b07a00" strokeWidth="3.5" />
      <circle cx="32" cy="26" r="14" fill={color} stroke="#fff" strokeWidth="3" />
      <path d="M32 17 L34.6 23 L41 23.4 L36 27.5 L37.6 34 L32 30.4 L26.4 34 L28 27.5 L23 23.4 L29.4 23 Z" fill="#fff" />
    </svg>
  )
}

export function LockIcon({ size = 32, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M20 28 V20 A12 12 0 0 1 44 20 V28" stroke="#6b6355" strokeWidth="7" fill="none" strokeLinecap="round" />
      <rect x="12" y="27" width="40" height="30" rx="8" fill="#a39a8a" stroke="#6b6355" strokeWidth="3.5" />
      <circle cx="32" cy="40" r="4.5" fill="#6b6355" />
      <rect x="30" y="41" width="4" height="8" rx="2" fill="#6b6355" />
    </svg>
  )
}

export function CheckIcon({ size = 32, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M12 34 L26 48 L52 16" stroke="#fff" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}

export function GlobeIcon({ size = 32, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <circle cx="32" cy="32" r="26" fill="#33aaf0" stroke="#145e93" strokeWidth="3.5" />
      <path d="M18 18 C24 20 22 28 28 30 C34 32 30 40 26 44 C24 48 20 48 17 44 C12 36 12 26 18 18 Z M38 10 C40 16 46 16 48 22 C50 28 44 30 46 36 C48 40 54 40 56 36" fill="#58b947" stroke="#2f7a2c" strokeWidth="2" />
      <path d="M14 22 Q22 12 34 10" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" fill="none" strokeOpacity="0.6" />
    </svg>
  )
}

export function SpeakerIcon({ size = 32, className, off }: P & { off?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M10 24 H22 L36 12 V52 L22 40 H10 Z" fill="#fff" stroke="#3d2614" strokeWidth="3.5" strokeLinejoin="round" />
      {off ? (
        <path d="M44 24 L58 40 M58 24 L44 40" stroke="#e2445c" strokeWidth="5" strokeLinecap="round" />
      ) : (
        <>
          <path d="M44 24 Q50 32 44 40" stroke="#3d2614" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M50 16 Q62 32 50 48" stroke="#3d2614" strokeWidth="4" fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

export function BackIcon({ size = 32, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M38 12 L18 32 L38 52" stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  )
}

export function ChestIcon({ size = 32, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M8 28 Q8 12 32 12 Q56 12 56 28 Z" fill="#c9762b" stroke="#5a3a1f" strokeWidth="3.5" strokeLinejoin="round" />
      <rect x="8" y="28" width="48" height="26" rx="4" fill="#a85d1f" stroke="#5a3a1f" strokeWidth="3.5" />
      <rect x="27" y="22" width="10" height="14" rx="3" fill="#ffc21a" stroke="#8a5a00" strokeWidth="2.5" />
      <path d="M14 18 Q22 14 30 14" stroke="#fff" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export function MapIcon({ size = 32, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <path d="M6 14 L22 8 L42 14 L58 8 V50 L42 56 L22 50 L6 56 Z" fill="#fff1b8" stroke="#5a3a1f" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M22 8 V50 M42 14 V56" stroke="#5a3a1f" strokeWidth="2.5" strokeOpacity="0.5" />
      <path d="M14 40 Q24 30 30 36 T48 22" stroke="#e2445c" strokeWidth="3.5" strokeDasharray="4 5" fill="none" strokeLinecap="round" />
      <path d="M45 18 L52 25 M52 18 L45 25" stroke="#e2445c" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  )
}

/** Icons for node types on the learning path. */
export function NodeGlyph({ type, size = 40 }: { type: 'start' | 'sample' | 'lesson' | 'quiz' | 'practice' | 'badge'; size?: number }) {
  const s = { width: size, height: size, viewBox: '0 0 64 64' }
  switch (type) {
    case 'sample':
      // A sprouting seedling: the signature ZOOLI lesson for this class.
      return (
        <svg {...s} aria-hidden>
          <path d="M32 58 V26" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
          <path d="M32 32 C20 32 12 24 12 14 C24 14 32 22 32 32 Z" fill="#fff" stroke="#2f7a2c" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M32 38 C44 38 52 30 52 20 C40 20 32 28 32 38 Z" fill="#fff" stroke="#2f7a2c" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="32" cy="22" r="4.5" fill="#ffd54f" stroke="#c67c00" strokeWidth="2" />
        </svg>
      )
    case 'start':
      return (
        <svg {...s} aria-hidden>
          <path d="M16 6 V60" stroke="#5a3a1f" strokeWidth="5" strokeLinecap="round" />
          <path d="M18 8 Q34 2 50 10 L44 20 L50 30 Q34 24 18 30 Z" fill="#ff5c75" stroke="#8f1f33" strokeWidth="3" strokeLinejoin="round" />
        </svg>
      )
    case 'lesson':
      return (
        <svg {...s} aria-hidden>
          <path d="M6 14 Q20 8 32 16 Q44 8 58 14 V52 Q44 46 32 54 Q20 46 6 52 Z" fill="#fff" stroke="#3d2614" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M32 16 V54" stroke="#3d2614" strokeWidth="3" />
          <path d="M12 24 H26 M12 32 H26 M38 24 H52 M38 32 H52" stroke="#33aaf0" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )
    case 'quiz':
      return (
        <svg {...s} aria-hidden>
          <path d="M20 22 A12 12 0 1 1 36 33 Q32 36 32 42" stroke="#fff" strokeWidth="9" strokeLinecap="round" fill="none" />
          <circle cx="32" cy="54" r="5.5" fill="#fff" />
        </svg>
      )
    case 'practice':
      return (
        <svg {...s} aria-hidden>
          <circle cx="32" cy="32" r="26" fill="#fff" stroke="#3d2614" strokeWidth="3" />
          <circle cx="32" cy="32" r="17" fill="#ff5c75" />
          <circle cx="32" cy="32" r="9" fill="#fff" />
          <circle cx="32" cy="32" r="3.5" fill="#ff5c75" />
        </svg>
      )
    case 'badge':
      return <ChestIcon size={size} />
  }
}

/** Bits — one of the six collectible puzzle pieces. */
export function BitIcon({ size = 32, className, color = '#9b6fd8', dim }: P & { color?: string; dim?: boolean }) {
  const fill = dim ? '#cfc6b6' : color
  const line = dim ? '#8d8576' : 'rgba(43,26,14,0.7)'
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <path
        d="M10 12 H26 a6 6 0 0 1 12 0 H54 V28 a6 6 0 0 0 0 12 V56 H38 a6 6 0 0 0 -12 0 H10 V40 a6 6 0 0 1 0 -12 Z"
        fill={fill}
        stroke={line}
        strokeWidth="3.4"
        strokeLinejoin="round"
      />
      <path d="M17 19 Q24 15 31 16" stroke="#fff" strokeOpacity={dim ? 0.3 : 0.7} strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/** Totem — the finished collectible, built from all six Bits. */
export function TotemIcon({ size = 32, className, dim }: P & { dim?: boolean }) {
  const g = dim ? ['#cfc6b6', '#a9a194'] : ['#ffe27a', '#e8902a']
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <linearGradient id={`tot${dim ? 'd' : ''}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={g[0]} />
          <stop offset="1" stopColor={g[1]} />
        </linearGradient>
      </defs>
      <path d="M32 3 L40 13 H24 Z" fill={`url(#tot${dim ? 'd' : ''})`} stroke="#8a5a00" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="16" y="13" width="32" height="15" rx="4" fill={`url(#tot${dim ? 'd' : ''})`} stroke="#8a5a00" strokeWidth="3" />
      <rect x="13" y="28" width="38" height="16" rx="4" fill={dim ? '#bdb4a5' : '#ffc21a'} stroke="#8a5a00" strokeWidth="3" />
      <rect x="18" y="44" width="28" height="15" rx="4" fill={`url(#tot${dim ? 'd' : ''})`} stroke="#8a5a00" strokeWidth="3" />
      <circle cx="32" cy="20" r="3.4" fill="#2f4fa8" stroke="#fff" strokeWidth="1.6" />
      <circle cx="32" cy="36" r="3.4" fill="#58b947" stroke="#fff" strokeWidth="1.6" />
      <circle cx="32" cy="51" r="3.4" fill="#e2445c" stroke="#fff" strokeWidth="1.6" />
    </svg>
  )
}

/** Ollie's Wonder Flight — the daily discovery quest. */
export function WonderIcon({ size = 32, className }: P) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} aria-hidden>
      <circle cx="32" cy="32" r="25" fill="#2a4fa8" stroke="#16306e" strokeWidth="3.4" />
      <circle cx="32" cy="32" r="17" fill="#13245c" />
      <path d="M22 40 L30 26 L34 34 L42 22" stroke="#ffd54f" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {[[24, 22], [40, 38], [38, 26], [26, 36]].map(([x, y], i) => (
        <path key={i} d={`M${x} ${y - 3.4} L${x + 1.2} ${y - 1.2} L${x + 3.4} ${y} L${x + 1.2} ${y + 1.2} L${x} ${y + 3.4} L${x - 1.2} ${y + 1.2} L${x - 3.4} ${y} L${x - 1.2} ${y - 1.2} Z`} fill="#fff6c8" />
      ))}
      <path d="M14 22 Q22 12 34 10" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" fill="none" strokeOpacity="0.5" />
    </svg>
  )
}
