import { useMemo, type CSSProperties } from 'react'

// Seeded random so particle layouts stay stable across renders.
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export function Fireflies({ count = 26, seed = 7, color = '#fff3a0' }: { count?: number; seed?: number; color?: string }) {
  const items = useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: count }, () => ({
      left: r() * 100,
      top: 10 + r() * 85,
      size: 3 + r() * 5,
      dur: 7 + r() * 9,
      delay: -r() * 12,
      dx: (r() - 0.5) * 120,
      dy: (r() - 0.5) * 120,
    }))
  }, [count, seed])
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((p, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={
            {
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: p.size,
              height: p.size,
              background: color,
              boxShadow: `0 0 ${p.size * 3}px ${p.size}px ${color}aa`,
              animation: `firefly ${p.dur}s ease-in-out ${p.delay}s infinite`,
              '--dx': `${p.dx}px`,
              '--dy': `${p.dy}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  )
}

const LEAF_COLORS = ['#7fd35f', '#58b947', '#ffc21a', '#ff8a3d', '#c9a8f2']

export function FallingLeaves({ count = 12, seed = 3 }: { count?: number; seed?: number }) {
  const items = useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: count }, () => ({
      left: r() * 100,
      size: 14 + r() * 16,
      dur: 11 + r() * 10,
      delay: -r() * 20,
      sway: `${30 + r() * 60}px`,
      color: LEAF_COLORS[Math.floor(r() * LEAF_COLORS.length)],
      petal: r() > 0.6,
    }))
  }, [count, seed])
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((p, i) => (
        <svg
          key={i}
          width={p.size}
          height={p.size}
          viewBox="0 0 20 20"
          className="absolute top-0"
          style={{ left: `${p.left}%`, animation: `leaf-fall ${p.dur}s linear ${p.delay}s infinite`, '--sway': p.sway } as CSSProperties}
        >
          {p.petal ? (
            <ellipse cx="10" cy="10" rx="5" ry="8" fill={p.color} opacity="0.9" />
          ) : (
            <path d="M10 1 C17 5 17 14 10 19 C3 14 3 5 10 1 Z M10 3 V18" fill={p.color} stroke="#2f7a2c" strokeOpacity="0.5" strokeWidth="1" />
          )}
        </svg>
      ))}
    </div>
  )
}

function Butterfly({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <g style={{ transformOrigin: '20px 20px', animation: 'wing 0.35s ease-in-out infinite' }}>
        <path d="M20 20 C10 4 0 8 4 18 C6 24 14 24 20 20 Z" fill={color} stroke="#3d2614" strokeWidth="1.2" />
        <path d="M20 20 C30 4 40 8 36 18 C34 24 26 24 20 20 Z" fill={color} stroke="#3d2614" strokeWidth="1.2" />
        <path d="M20 21 C12 26 8 34 14 34 C18 34 20 28 20 21 Z" fill={color} opacity="0.85" stroke="#3d2614" strokeWidth="1.2" />
        <path d="M20 21 C28 26 32 34 26 34 C22 34 20 28 20 21 Z" fill={color} opacity="0.85" stroke="#3d2614" strokeWidth="1.2" />
      </g>
      <rect x="19" y="12" width="2" height="20" rx="1" fill="#3d2614" />
    </svg>
  )
}

export function Butterflies({ count = 3, seed = 11 }: { count?: number; seed?: number }) {
  const items = useMemo(() => {
    const r = rng(seed)
    const colors = ['#ffb3d1', '#9fdcff', '#ffd54f', '#c9a8f2']
    return Array.from({ length: count }, (_, i) => ({
      left: 5 + r() * 55,
      top: 30 + r() * 45,
      dur: 18 + r() * 12,
      delay: -r() * 20,
      color: colors[i % colors.length],
      size: 26 + r() * 14,
    }))
  }, [count, seed])
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((b, i) => (
        <div key={i} className="absolute" style={{ left: `${b.left}%`, top: `${b.top}%`, animation: `butterfly-path ${b.dur}s ease-in-out ${b.delay}s infinite` }}>
          <Butterfly color={b.color} size={b.size} />
        </div>
      ))}
    </div>
  )
}

function Cloud({ w }: { w: number }) {
  return (
    <svg width={w} height={w * 0.45} viewBox="0 0 200 90" aria-hidden>
      <path d="M30 80 C5 80 5 50 30 48 C30 20 70 14 82 34 C92 10 140 10 146 40 C175 34 195 60 175 80 Z" fill="#fff" />
    </svg>
  )
}

export function Clouds({ count = 4, seed = 5, opacity = 0.75 }: { count?: number; seed?: number; opacity?: number }) {
  const items = useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: count }, () => ({ top: r() * 22, w: 140 + r() * 160, dur: 70 + r() * 60, delay: -r() * 120 }))
  }, [count, seed])
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" style={{ opacity }}>
      {items.map((c, i) => (
        <div key={i} className="absolute left-0" style={{ top: `${c.top}%`, animation: `cloud-drift ${c.dur}s linear ${c.delay}s infinite`, filter: 'blur(1px)' }}>
          <Cloud w={c.w} />
        </div>
      ))}
    </div>
  )
}

export function LightRays({ origin = '15% -10%' }: { origin?: string }) {
  return (
    <div
      className="pointer-events-none absolute inset-0 mix-blend-screen"
      style={{
        background: `repeating-conic-gradient(from 200deg at ${origin}, rgba(255,236,170,0.0) 0deg 6deg, rgba(255,236,170,0.22) 7deg 10deg, rgba(255,236,170,0) 11deg 18deg)`,
        maskImage: 'linear-gradient(180deg, black 0%, transparent 85%)',
        WebkitMaskImage: 'linear-gradient(180deg, black 0%, transparent 85%)',
        animation: 'ray 7s ease-in-out infinite',
      }}
    />
  )
}

export function Twinkles({ count = 18, seed = 21 }: { count?: number; seed?: number }) {
  const items = useMemo(() => {
    const r = rng(seed)
    return Array.from({ length: count }, () => ({ left: r() * 100, top: r() * 100, size: 8 + r() * 14, delay: -r() * 3 }))
  }, [count, seed])
  return (
    <div className="pointer-events-none absolute inset-0">
      {items.map((s, i) => (
        <svg key={i} width={s.size} height={s.size} viewBox="0 0 20 20" className="absolute animate-twinkle" style={{ left: `${s.left}%`, top: `${s.top}%`, animationDelay: `${s.delay}s` }}>
          <path d="M10 0 L12 8 L20 10 L12 12 L10 20 L8 12 L0 10 L8 8 Z" fill="#fff6c8" />
        </svg>
      ))}
    </div>
  )
}
