import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { TraceShape } from '../data/lessons'
import { starBurst } from '../lib/fx'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'
import type { Mood } from './Character'
import { SparkIcon } from './Icons'

const HIT_RADIUS = 30
const STRAY_RADIUS = 62

type Pt = { x: number; y: number }

export function TracingExercise({
  shapes,
  onReact,
  onDone,
}: {
  shapes: TraceShape[]
  onReact: (mood: Mood, text: string) => void
  onDone: (perfect: boolean) => void
}) {
  const { t } = useStore()
  const [index, setIndex] = useState(0)
  const shape = shapes[index]
  const pathRef = useRef<SVGPathElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const [samples, setSamples] = useState<Pt[]>([])
  const [hit, setHit] = useState<boolean[]>([])
  const [strokes, setStrokes] = useState<Pt[][]>([])
  const [drawing, setDrawing] = useState(false)
  const [complete, setComplete] = useState(false)
  const [flash, setFlash] = useState<string | null>(null)
  const [guide, setGuide] = useState<Pt>({ x: 0, y: 0 })
  const strays = useRef(0)
  const strayedThisStroke = useRef(false)
  const lastTick = useRef(0)
  const hitRef = useRef<boolean[]>([])
  const doneRef = useRef(false)

  // Sample points along the path whenever the shape changes.
  useLayoutEffect(() => {
    const p = pathRef.current
    if (!p) return
    const len = p.getTotalLength()
    const n = Math.max(16, Math.ceil(len / 14))
    const pts = Array.from({ length: n + 1 }, (_, i) => {
      const q = p.getPointAtLength((len * i) / n)
      return { x: q.x, y: q.y }
    })
    setSamples(pts)
    hitRef.current = pts.map(() => false)
    doneRef.current = false
    setHit(hitRef.current)
    setStrokes([])
    setComplete(false)
  }, [shape.id])

  // A guiding spark that runs along the path until the child starts.
  useEffect(() => {
    const p = pathRef.current
    if (!p || complete) return
    const len = p.getTotalLength()
    let raf = 0
    const start = performance.now()
    const loop = (now: number) => {
      const k = ((now - start) / 2600) % 1
      const q = p.getPointAtLength(len * k)
      setGuide({ x: q.x, y: q.y })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [shape.id, complete])

  useEffect(() => {
    onReact('listening', t('followDots'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shape.id, t])

  const progress = hit.length ? hit.filter(Boolean).length / hit.length : 0

  const toSvg = useCallback((e: React.PointerEvent): Pt => {
    const svg = svgRef.current!
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const m = svg.getScreenCTM()!.inverse()
    const r = pt.matrixTransform(m)
    return { x: r.x, y: r.y }
  }, [])

  function addPoint(p: Pt) {
    let nearest = Infinity
    let changed = false
    const next = hitRef.current.slice()
    samples.forEach((s, i) => {
      const d = Math.hypot(s.x - p.x, s.y - p.y)
      if (d < nearest) nearest = d
      if (d < HIT_RADIUS && !next[i]) {
        next[i] = true
        changed = true
      }
    })
    if (changed) {
      hitRef.current = next
      setHit(next)
      const now = performance.now()
      if (now - lastTick.current > 70) {
        sfx.trace()
        lastTick.current = now
      }
      const pr = next.filter(Boolean).length / next.length
      if (pr >= 0.9) finish()
    }
    if (doneRef.current) return
    if (nearest > STRAY_RADIUS && !strayedThisStroke.current) {
      strayedThisStroke.current = true
      strays.current += 1
      sfx.gentle()
      showFlash(t('tryAgain'))
      onReact('encouraging', t('tryAgain') + ' ' + t('followDots'))
    }
    setStrokes((all) => {
      const copy = all.slice()
      copy[copy.length - 1] = [...copy[copy.length - 1], p]
      return copy
    })
  }

  function showFlash(text: string) {
    setFlash(text)
    window.setTimeout(() => setFlash(null), 1100)
  }

  function finish() {
    if (doneRef.current) return
    doneRef.current = true
    setComplete(true)
    setDrawing(false)
    sfx.correct()
    const word = index % 2 === 0 ? t('greatJob') : t('wonderful')
    showFlash(word)
    onReact('happy', word)
    const r = svgRef.current?.getBoundingClientRect()
    if (r) starBurst({ x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight })
    window.setTimeout(() => {
      if (index < shapes.length - 1) setIndex((i) => i + 1)
      else onDone(strays.current === 0)
    }, 1700)
  }

  const lastPrompt = useRef(0)
  function onUp() {
    if (!drawing) return
    setDrawing(false)
    if (!complete && progress > 0.45 && performance.now() - lastPrompt.current > 2500) {
      lastPrompt.current = performance.now()
      onReact('encouraging', t('almost'))
    }
  }

  const startPt = samples[0]
  const endPt = samples[samples.length - 1]

  return (
    <div className="flex flex-col items-center">
      {/* Shape tabs */}
      {shapes.length > 1 && (
        <div className="mb-3 flex gap-2">
          {shapes.map((s, i) => (
            <div
              key={s.id}
              className={`rounded-full px-4 py-1 text-lg font-extrabold ${i === index ? 'bg-sun-400 text-bark-800' : i < index ? 'bg-leaf-500 text-white' : 'bg-white/60 text-bark-600'}`}
              style={{ border: '3px solid #fff' }}
            >
              {i < index ? '✓ ' : ''}
              {t(s.label)}
            </div>
          ))}
        </div>
      )}

      <div className="relative">
        <svg
          ref={svgRef}
          viewBox="0 0 400 400"
          className="touch-none rounded-[40px]"
          style={{
            width: 'min(62vh, 88vw)',
            height: 'min(62vh, 88vw)',
            background: 'radial-gradient(circle at 40% 30%, #fffdf6 0%, #fbeccd 70%, #f1d9a8 100%)',
            border: '6px solid #fff',
            boxShadow: '0 10px 0 #d9b48a, 0 24px 50px rgba(43,26,14,0.35), inset 0 0 40px rgba(217,180,138,0.35)',
            cursor: 'crosshair',
          }}
          onPointerDown={(e) => {
            if (complete) return
            e.currentTarget.setPointerCapture?.(e.pointerId)
            strayedThisStroke.current = false
            setDrawing(true)
            setStrokes((s) => [...s, []])
            addPoint(toSvg(e))
          }}
          onPointerMove={(e) => drawing && !doneRef.current && addPoint(toSvg(e))}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onPointerLeave={onUp}
        >
          <defs>
            <linearGradient id="rainbow" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#ff5c75" />
              <stop offset="0.35" stopColor="#ffc21a" />
              <stop offset="0.7" stopColor="#58b947" />
              <stop offset="1" stopColor="#33aaf0" />
            </linearGradient>
            <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Soft track */}
          <path d={shape.d} stroke="#ffe8a8" strokeWidth="46" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.7" />
          {/* Measuring path (also the dotted guide) */}
          <motion.path
            ref={pathRef}
            d={shape.d}
            stroke="#ff9f1a"
            strokeWidth="12"
            strokeDasharray="0.1 22"
            strokeLinecap="round"
            fill="none"
            filter="url(#glow)"
            animate={{ opacity: complete ? 0 : [0.55, 1, 0.55] }}
            transition={{ duration: 1.4, repeat: Infinity }}
          />
          {/* Lit dots the child has reached */}
          {samples.map((s, i) => (hit[i] ? <circle key={i} cx={s.x} cy={s.y} r="9" fill="#58b947" opacity={complete ? 0 : 0.9} /> : null))}

          {/* Child's strokes */}
          {strokes.map((st, i) =>
            st.length > 1 ? (
              <polyline key={i} points={st.map((p) => `${p.x},${p.y}`).join(' ')} stroke="url(#rainbow)" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={complete ? 0 : 0.9} />
            ) : null,
          )}

          {/* Completed: the shape fills in with a rainbow */}
          {complete && (
            <motion.path
              d={shape.d}
              stroke="url(#rainbow)"
              strokeWidth="24"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              filter="url(#glow)"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.7, ease: 'easeOut' }}
            />
          )}

          {/* Start + end markers */}
          {startPt && !complete && (
            <g>
              <motion.circle cx={startPt.x} cy={startPt.y} r="22" fill="#58b947" stroke="#fff" strokeWidth="5" animate={{ r: [20, 26, 20] }} transition={{ duration: 1.1, repeat: Infinity }} />
              <path d={`M${startPt.x - 6} ${startPt.y - 9} L${startPt.x + 9} ${startPt.y} L${startPt.x - 6} ${startPt.y + 9} Z`} fill="#fff" />
            </g>
          )}
          {endPt && !complete && shape.id !== 'circle' && shape.id !== 'triangle' && (
            <text x={endPt.x} y={endPt.y + 12} fontSize="34" textAnchor="middle">
              ⭐
            </text>
          )}
          {/* Guide spark */}
          {!complete && progress < 0.08 && <circle cx={guide.x} cy={guide.y} r="12" fill="#fff" stroke="#ffc21a" strokeWidth="5" filter="url(#glow)" />}
        </svg>

        {/* Pointing hand hint before the first touch */}
        <AnimatePresence>
          {strokes.length === 0 && startPt && (
            <motion.div
              className="pointer-events-none absolute text-5xl"
              style={{ left: `${(startPt.x / 400) * 100}%`, top: `${(startPt.y / 400) * 100}%` }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, x: [10, 24, 10], y: [16, 30, 16] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              👆
            </motion.div>
          )}
        </AnimatePresence>

        {/* Big feedback word */}
        <AnimatePresence>
          {flash && (
            <motion.div
              key={flash}
              className="pointer-events-none absolute inset-0 grid place-items-center"
              initial={{ scale: 0.3, opacity: 0, rotate: -10 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 1.4, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 14 }}
            >
              <span className="text-storybook text-5xl font-extrabold md:text-7xl" style={{ color: complete ? '#ffc21a' : '#ff8a3d' }}>
                {flash}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Star meter */}
      <div className="mt-5 flex items-center gap-2">
        {[0.33, 0.66, 0.9].map((th, i) => (
          <motion.div key={i} animate={progress >= th ? { scale: [1, 1.4, 1] } : {}} transition={{ duration: 0.4 }}>
            <SparkIcon size={46} dim={progress < th} />
          </motion.div>
        ))}
      </div>
    </div>
  )
}
