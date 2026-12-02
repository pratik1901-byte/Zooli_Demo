import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { fx, type RewardKind } from '../lib/fx'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'
import { BadgeIcon, BitIcon, SparkIcon, WingIcon, ZingIcon } from './Icons'
import { TOTAL_BITS } from '../data/rewards'

/** Number that rolls up/down smoothly whenever it changes. */
export function RollingNumber({ value, from, className = '' }: { value: number; from?: number; className?: string }) {
  const mv = useMotionValue(from ?? value)
  const rounded = useTransform(mv, (v) => Math.round(v).toLocaleString())
  useEffect(() => {
    const c = animate(mv, value, { duration: 0.9, ease: 'easeOut' })
    return () => c.stop()
  }, [value, mv])
  return <motion.span className={className}>{rounded}</motion.span>
}

function StatPill({ kind, value, icon, accent, suffix }: { kind: string; value: number; icon: React.ReactNode; accent: string; suffix?: string }) {
  const prev = useRef(value)
  const [bump, setBump] = useState(0)
  useEffect(() => {
    if (value > prev.current) setBump((b) => b + 1)
    prev.current = value
  }, [value])
  return (
    <motion.div
      data-hud={kind}
      key={bump}
      animate={bump ? { scale: [1, 1.25, 1], rotate: [0, -4, 4, 0] } : undefined}
      transition={{ duration: 0.5 }}
      className="flex items-center gap-1.5 rounded-full py-1 pl-1 pr-4 md:pr-5"
      style={{ background: 'rgba(43,26,14,0.55)', border: `3px solid ${accent}`, boxShadow: '0 4px 0 rgba(0,0,0,0.25)', backdropFilter: 'blur(6px)' }}
    >
      <span className="grid h-9 w-9 place-items-center md:h-10 md:w-10">{icon}</span>
      <span className="text-xl font-extrabold text-white md:text-2xl">
        <RollingNumber value={value} />
        {suffix}
      </span>
    </motion.div>
  )
}

/**
 * The HUD: Sparks, Zings, Wings, Badges and Bits, in ZOOLI's own vocabulary.
 * `data-hud` values match `RewardKind` in lib/fx so earned rewards know where to fly.
 */
export function StatsBar({ compact = false }: { compact?: boolean }) {
  const { sparks, zings, wings, badges, bits } = useStore()
  return (
    <div className="flex flex-wrap items-center gap-2 md:gap-3">
      <StatPill kind="spark" value={sparks} accent="#ffc21a" icon={<SparkIcon size={34} />} />
      <StatPill kind="zing" value={zings} accent="#3cc8f0" icon={<ZingIcon size={32} />} />
      {!compact && <StatPill kind="wing" value={wings} accent="#ff8a3d" icon={<WingIcon size={32} />} />}
      {!compact && <StatPill kind="badge" value={badges.length} accent="#ff5c75" icon={<BadgeIcon size={34} />} />}
      <StatPill kind="bit" value={bits.length} accent="#9b6fd8" icon={<BitIcon size={30} />} suffix={`/${TOTAL_BITS}`} />
    </div>
  )
}

type Flyer = { id: string; kind: RewardKind; from: { x: number; y: number }; to: { x: number; y: number }; delay: number; last: boolean; done?: () => void }

/** Renders reward icons flying from where they were earned into the HUD counters. */
export function FlyLayer() {
  const [flyers, setFlyers] = useState<Flyer[]>([])
  useEffect(
    () =>
      fx.onFly((req) => {
        const target = document.querySelector(`[data-hud="${req.kind}"]`)
        const r = target?.getBoundingClientRect()
        const to = r ? { x: r.left + 22, y: r.top + r.height / 2 } : { x: 60, y: 40 }
        const batch: Flyer[] = Array.from({ length: req.count }, (_, i) => ({
          id: `${req.id}-${i}`,
          kind: req.kind,
          from: { x: req.from.x + (Math.random() - 0.5) * 80, y: req.from.y + (Math.random() - 0.5) * 60 },
          to,
          delay: i * 0.07,
          last: i === req.count - 1,
          done: i === req.count - 1 ? req.done : undefined,
        }))
        setFlyers((f) => [...f, ...batch])
      }),
    [],
  )
  return (
    <div className="pointer-events-none fixed inset-0 z-[95]">
      <AnimatePresence>
        {flyers.map((f) => (
          <motion.div
            key={f.id}
            className="absolute"
            initial={{ x: f.from.x - 18, y: f.from.y - 18, scale: 0, opacity: 1 }}
            animate={{
              x: [f.from.x - 18, (f.from.x + f.to.x) / 2 - 18 + 60, f.to.x - 18],
              y: [f.from.y - 18, Math.min(f.from.y, f.to.y) - 120, f.to.y - 18],
              scale: [0, 1.4, 0.7],
            }}
            transition={{ duration: 0.85, delay: f.delay, ease: [0.3, 0, 0.6, 1] }}
            onAnimationComplete={() => {
              sfx.coin()
              setFlyers((all) => all.filter((x) => x.id !== f.id))
              f.done?.()
            }}
          >
            {f.kind === 'spark' ? <SparkIcon size={36} /> : <ZingIcon size={34} />}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
