import { motion } from 'framer-motion'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { gsap } from '../lib/gsap'
import { sfx } from '../lib/sound'
import type { PathNode } from '../data/lessons'
import { LessonNode, nodeSize, type NodeState } from './LessonNode'

const SPACING = 168
const PAD_TOP = 190
const PAD_BOTTOM = 120

function smoothPath(pts: { x: number; y: number }[]) {
  if (pts.length < 2) return ''
  let d = `M${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 }
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 }
    d += ` C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${p2.x} ${p2.y}`
  }
  return d
}

function Flower({ x, y, color, s = 1 }: { x: number; y: number; color: string; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 18 Q-2 8 0 0" stroke="#2f7a2c" strokeWidth="3" fill="none" />
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse key={a} cx="0" cy="-8" rx="5" ry="8" fill={color} transform={`rotate(${a})`} />
      ))}
      <circle r="4.5" fill="#ffd54f" />
    </g>
  )
}

function Tuft({ x, y }: { x: number; y: number }) {
  return <path d={`M${x - 12} ${y} Q${x - 8} ${y - 18} ${x - 3} ${y} Q${x} ${y - 24} ${x + 4} ${y} Q${x + 9} ${y - 16} ${x + 13} ${y}`} fill="#4c9a3a" opacity="0.8" />
}

// Remembers where the child's token last stood on each path, so we can animate the journey forward.
const lastSeen: Record<string, number> = {}

export function LearningPath({ nodes, done, onOpen, onLocked, childInitial, trackKey }: { nodes: PathNode[]; done: number; onOpen: (n: PathNode) => void; onLocked: () => void; childInitial: string; trackKey: string }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const travelRef = useRef<SVGPathElement>(null)
  const tokenRef = useRef<HTMLDivElement>(null)
  const [travel, setTravel] = useState<{ from: number; to: number } | null>(() => {
    const prev = lastSeen[trackKey]
    const to = Math.min(done, nodes.length - 1)
    return prev !== undefined && prev < to ? { from: prev, to } : null
  })
  const currentRef = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(600)

  useLayoutEffect(() => {
    const el = wrapRef.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    setW(el.clientWidth)
    return () => ro.disconnect()
  }, [])

  const height = PAD_TOP + PAD_BOTTOM + (nodes.length - 1) * SPACING
  const amp = Math.min(220, w * 0.28)
  // Start at the bottom, climb to the top.
  const pts = useMemo(
    () => nodes.map((_, i) => ({ x: w / 2 + Math.sin(i * 1.15) * amp, y: height - PAD_BOTTOM - i * SPACING })),
    [nodes, w, amp, height],
  )
  const full = smoothPath(pts)
  const progressPts = pts.slice(0, Math.min(done + 1, pts.length))
  const lit = smoothPath(progressPts)

  const travelD = travel ? smoothPath(pts.slice(travel.from, travel.to + 1)) : ''

  // GSAP MotionPath: the child's token hops along the trail to the newly unlocked stop.
  useEffect(() => {
    lastSeen[trackKey] = Math.min(done, nodes.length - 1)
    if (!travel || !travelRef.current || !tokenRef.current) return
    const token = tokenRef.current
    const path = travelRef.current
    const tl = gsap.timeline({ delay: 1.1, onComplete: () => setTravel(null) })
    tl.set(token, { opacity: 1, scale: 0 })
      .to(token, { scale: 1, duration: 0.35, ease: 'back.out(3)' })
      .to(token, {
        duration: 1.5 + (travel.to - travel.from) * 0.3,
        ease: 'power1.inOut',
        motionPath: { path, align: path, alignOrigin: [0.5, 0.5] },
        onUpdate: function () {
          if (Math.random() < 0.18) sfx.trace()
        },
      })
      .to(token, { y: '-=40', duration: 0.22, ease: 'power2.out', yoyo: true, repeat: 3 }, '>-0.05')
      .add(() => sfx.sparkle(), '<')
      .to(token, { scale: 0, opacity: 0, duration: 0.3, ease: 'back.in(2)' })
    return () => {
      tl.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [travel, w])

  const deco = useMemo(() => {
    const colors = ['#ff8fb1', '#c9a8f2', '#fff', '#ff8a3d', '#9fdcff']
    const out: { x: number; y: number; c: string; s: number; tuft: boolean }[] = []
    for (let i = 0; i < nodes.length * 3; i++) {
      const y = 60 + ((i * 97) % (height - 80))
      const side = i % 2 ? 1 : -1
      const x = w / 2 + side * (amp + 70 + ((i * 53) % 90))
      out.push({ x, y, c: colors[i % colors.length], s: 0.8 + ((i * 7) % 5) / 8, tuft: i % 3 === 0 })
    }
    return out
  }, [nodes.length, height, w, amp])

  useEffect(() => {
    const id = setTimeout(() => currentRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 500)
    return () => clearTimeout(id)
  }, [done])

  return (
    <div ref={wrapRef} className="relative mx-auto w-full max-w-3xl" style={{ height }}>
      <svg className="absolute inset-0" width={w} height={height} aria-hidden>
        <defs>
          <linearGradient id="goldTrail" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="#ffe27a" />
            <stop offset="1" stopColor="#ffb300" />
          </linearGradient>
          <filter id="trailGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {deco.map((d, i) => (d.tuft ? <Tuft key={i} x={d.x} y={d.y} /> : <Flower key={i} x={d.x} y={d.y} color={d.c} s={d.s} />))}
        {/* Path bed + stones */}
        <path d={full} stroke="#6b4a2b" strokeOpacity="0.35" strokeWidth="64" strokeLinecap="round" fill="none" transform="translate(0 8)" />
        <path d={full} stroke="#d9b48a" strokeWidth="58" strokeLinecap="round" fill="none" />
        <path d={full} stroke="#f6e7cf" strokeWidth="38" strokeDasharray="26 16" strokeLinecap="round" fill="none" />
        {/* Completed trail glows gold */}
        <motion.path
          d={lit}
          stroke="url(#goldTrail)"
          strokeWidth="22"
          strokeLinecap="round"
          fill="none"
          filter="url(#trailGlow)"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.6, ease: 'easeInOut', delay: 0.3 }}
        />
        {travel && <path ref={travelRef} d={travelD} fill="none" stroke="none" />}
        <motion.path d={lit} stroke="#fff" strokeWidth="5" strokeDasharray="2 22" strokeLinecap="round" fill="none" animate={{ strokeDashoffset: [0, -48] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }} />
      </svg>

      {nodes.map((n, i) => {
        const state: NodeState = i < done ? 'done' : i === done ? 'current' : 'locked'
        return (
          <motion.div
            key={n.id}
            ref={state === 'current' ? currentRef : undefined}
            className="absolute"
            style={{ left: pts[i].x - nodeSize(n.type) / 2, top: pts[i].y - nodeSize(n.type) / 2, zIndex: state === 'current' ? 10 : 1 }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15 + (nodes.length - i) * 0.06, type: 'spring', stiffness: 260, damping: 16 }}
          >
            <LessonNode node={n} state={state} hidePin={!!travel} onOpen={() => onOpen(n)} onLocked={onLocked} childInitial={childInitial} />
          </motion.div>
        )
      })}
      {travel && (
        <div ref={tokenRef} className="pointer-events-none absolute left-0 top-0 z-30 opacity-0">
          <div className="relative grid h-16 w-16 place-items-center rounded-full bg-gradient-to-b from-sun-400 to-sun-600 text-3xl font-extrabold text-white ring-[5px] ring-white" style={{ boxShadow: '0 5px 0 #8a5a00, 0 0 30px 10px rgba(255,213,79,0.8)' }}>
            {childInitial}
          </div>
        </div>
      )}
    </div>
  )
}
