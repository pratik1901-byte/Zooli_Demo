import { AnimatePresence, motion, useMotionValue, useSpring, type TargetAndTransition } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { portrait, TEACHERS, type TeacherId } from '../data/teachers'
import { gsap, useGSAP } from '../lib/gsap'
import { useSpeechMood } from '../lib/ollie'

export type Mood = 'idle' | 'listening' | 'thinking' | 'happy' | 'excited' | 'celebrating' | 'encouraging'

const MOTION: Record<Mood, TargetAndTransition> = {
  idle: { y: [0, -6, 0], rotate: 0, scale: [1, 1.015, 1], transition: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } },
  listening: { rotate: -7, y: [0, -3, 0], scale: 1.03, transition: { rotate: { type: 'spring', stiffness: 120 }, y: { duration: 2, repeat: Infinity } } },
  thinking: { rotate: [0, 5, 5, -2, 0], y: [0, -4, 0], transition: { duration: 3.6, repeat: Infinity, ease: 'easeInOut' } },
  happy: { y: [0, -22, 0, -12, 0], scale: [1, 1.06, 1, 1.03, 1], rotate: 0, transition: { duration: 1.1, repeat: Infinity, repeatDelay: 0.8 } },
  excited: { y: [0, -26, 0], scale: [1, 1.08, 1], rotate: [0, -4, 4, 0], transition: { duration: 0.6, repeat: Infinity } },
  celebrating: { rotate: [0, -12, 12, -8, 8, 0], scale: [1, 1.14, 1.08, 1.12, 1.1], y: [0, -30, -10, -24, -14], transition: { duration: 1.4, repeat: Infinity, repeatType: 'mirror' } },
  encouraging: { rotate: [0, 4, -3, 0], y: [0, 4, 0], scale: 1, transition: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } },
}

const RING: Record<Mood, string> = {
  idle: '#ffd54f',
  listening: '#9fdcff',
  thinking: '#c9a8f2',
  happy: '#ffd54f',
  excited: '#ffb347',
  celebrating: '#fff07a',
  encouraging: '#ffb3c7',
}

/** Eye centres on Ollie's portrait (fraction of width/height) for the blink rig. */
const OLLIE_EYES = [
  { x: 0.379, y: 0.246 },
  { x: 0.621, y: 0.227 },
]
const EYE_R = 0.068

function Emotes({ mood, size }: { mood: Mood; size: number }) {
  const s = size
  if (mood === 'listening') {
    const color = mood === 'listening' ? 'border-sky-300' : 'border-sun-400'
    return (
      <div className="pointer-events-none absolute" style={{ right: -s * 0.18, top: s * 0.25 }}>
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className={`absolute rounded-full border-[5px] ${color} border-b-transparent border-l-transparent`}
            style={{ width: s * 0.22 + i * 18, height: s * 0.22 + i * 18, top: -i * 9, left: -i * 9, rotate: 45 }}
            animate={{ opacity: [0, 1, 0], scale: [0.8, 1.1] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.22 }}
          />
        ))}
      </div>
    )
  }
  if (mood === 'thinking')
    return (
      <div className="pointer-events-none absolute" style={{ right: -s * 0.05, top: -s * 0.1 }}>
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white shadow"
            style={{ width: 10 + i * 8, height: 10 + i * 8, left: i * 16, top: -i * 18 }}
            animate={{ y: [0, -6, 0], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
        <motion.div
          className="absolute grid place-items-center rounded-full bg-white text-2xl font-extrabold text-wisteria-500 shadow-lg"
          style={{ width: s * 0.36, height: s * 0.28, left: 44, top: -s * 0.36 }}
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          ?
        </motion.div>
      </div>
    )
  const glyph = mood === 'happy' ? ['💛', '✨', '💛'] : mood === 'excited' ? ['⭐', '✨', '⭐'] : mood === 'encouraging' ? ['💪', '💗', '🌟'] : mood === 'celebrating' ? ['🎉', '⭐', '🎊'] : []
  if (!glyph.length) return null
  return (
    <div className="pointer-events-none absolute inset-0">
      {glyph.map((g, i) => (
        <motion.span
          key={`${mood}${i}`}
          className="absolute select-none"
          style={{ left: `${10 + i * 38}%`, bottom: '70%', fontSize: s * 0.18 }}
          initial={{ opacity: 0, y: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 0], y: -s * 0.45, scale: [0.4, 1.1, 0.9], rotate: (i - 1) * 18 }}
          transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.35, ease: 'easeOut' }}
        >
          {g}
        </motion.span>
      ))}
    </div>
  )
}

/** An owl wing in Ollie's barred cream-and-tan plumage. Root (shoulder) is at the top-right. */
export function OwlWing({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 100 140" className={className} style={style} aria-hidden>
      <defs>
        <linearGradient id="owlwing" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efe4c8" />
          <stop offset="0.55" stopColor="#cfb68a" />
          <stop offset="1" stopColor="#9c7a4f" />
        </linearGradient>
      </defs>
      <path d="M92 14 C46 4 6 34 6 92 C6 116 22 136 40 132 C46 124 52 126 58 118 C64 122 70 112 72 104 C82 82 96 48 92 14 Z" fill="url(#owlwing)" stroke="#5a4430" strokeWidth="3" strokeLinejoin="round" />
      {/* Barred feather pattern */}
      {[36, 52, 68, 84, 100].map((y, i) => (
        <path key={y} d={`M${18 + i * 2} ${y} Q${46} ${y - 8 - i} ${80 - i * 4} ${y - 18 - i * 2}`} stroke="#7a5a3a" strokeWidth="3.2" strokeLinecap="round" fill="none" opacity="0.65" />
      ))}
      {/* Flight feathers */}
      <path d="M14 104 Q22 128 38 130 M26 104 Q34 124 50 124 M40 100 Q48 118 60 116" stroke="#5a4430" strokeWidth="2.4" fill="none" opacity="0.7" />
      <path d="M80 22 Q66 20 52 26" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.6" />
    </svg>
  )
}

type WingPose = 'folded' | 'flap' | 'fastflap' | 'wave'
const wingPose = (m: Mood): WingPose =>
  m === 'celebrating' || m === 'excited' ? 'fastflap' : m === 'happy' ? 'flap' : m === 'encouraging' ? 'wave' : 'folded'

function Wings({ mood, size }: { mood: Mood; size: number }) {
  const pose = wingPose(mood)
  const w = size * 0.56
  const h = size * 0.78
  const anim = (side: 'l' | 'r'): TargetAndTransition => {
    if (pose === 'folded') return { rotate: [4, 0, 4], transition: { duration: 3.2, repeat: Infinity, ease: 'easeInOut' } }
    if (pose === 'flap') return { rotate: [10, -38, 10], transition: { duration: 0.55, repeat: Infinity, ease: 'easeInOut' } }
    if (pose === 'fastflap') return { rotate: [8, -55, 8], transition: { duration: 0.32, repeat: Infinity, ease: 'easeInOut' } }
    // Wave: one wing gestures while the other rests.
    return side === 'l'
      ? { rotate: [-6, -34, -10, -30, -6], transition: { duration: 1.6, repeat: Infinity, ease: 'easeInOut' } }
      : { rotate: [16, 12, 16], transition: { duration: 3, repeat: Infinity } }
  }
  return (
    <>
      <motion.div className="pointer-events-none absolute" style={{ width: w, height: h, left: -w * 0.78, top: size * 0.18, transformOrigin: '92% 10%' }} animate={anim('l')}>
        <OwlWing className="h-full w-full" />
      </motion.div>
      <motion.div className="pointer-events-none absolute" style={{ width: w, height: h, right: -w * 0.78, top: size * 0.18, transformOrigin: '8% 10%', scaleX: -1 }} animate={anim('r')}>
        <OwlWing className="h-full w-full" />
      </motion.div>
    </>
  )
}

/** Natural blinking, scheduled with GSAP (random gaps, the occasional double blink). */
function BlinkLids({ size }: { size: number }) {
  const root = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const lids = gsap.utils.toArray<HTMLElement>('.lid')
      gsap.set(lids, { scaleY: 0, transformOrigin: '50% 0%' })
      let call: gsap.core.Tween
      const blink = () => {
        const tl = gsap.timeline()
        tl.to(lids, { scaleY: 1, duration: 0.07, ease: 'power2.in' }).to(lids, { scaleY: 0, duration: 0.12, ease: 'power2.out' })
        if (Math.random() < 0.22) tl.to(lids, { scaleY: 1, duration: 0.07, delay: 0.08 }).to(lids, { scaleY: 0, duration: 0.12 })
        call = gsap.delayedCall(gsap.utils.random(2.2, 5.5), blink)
      }
      call = gsap.delayedCall(1.2, blink)
      return () => call?.kill()
    },
    { scope: root },
  )
  const r = size * EYE_R
  return (
    <div ref={root} className="pointer-events-none absolute inset-0">
      {OLLIE_EYES.map((e, i) => (
        <span
          key={i}
          className="lid absolute rounded-[50%]"
          style={{
            left: e.x * size - r,
            top: e.y * size - r * 0.98,
            width: r * 2,
            height: r * 1.96,
            background: 'linear-gradient(180deg, #a98c62 0%, #cdb68c 55%, #e3d3b1 100%)',
            borderBottom: `${Math.max(1.5, size * 0.008)}px solid #4a3522`,
          }}
        />
      ))}
    </div>
  )
}

/** Eyes (and head) drift toward the child's finger or mouse. */
function useGaze(enabled: boolean, ref: React.RefObject<HTMLDivElement>, size: number) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 60, damping: 14 })
  const sy = useSpring(y, { stiffness: 60, damping: 14 })
  useEffect(() => {
    if (!enabled) return
    const on = (e: PointerEvent) => {
      const r = ref.current?.getBoundingClientRect()
      if (!r) return
      const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth
      const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight
      x.set(Math.max(-1, Math.min(1, dx * 2)) * size * 0.035)
      y.set(Math.max(-1, Math.min(1, dy * 2)) * size * 0.025)
    }
    window.addEventListener('pointermove', on)
    return () => window.removeEventListener('pointermove', on)
  }, [enabled, ref, size, x, y])
  return { x: sx, y: sy }
}

export function Character({
  id,
  mood: baseMood = 'idle',
  size = 180,
  showName = false,
  className = '',
  wings,
  voiceDriven,
}: {
  id: TeacherId
  mood?: Mood
  size?: number
  showName?: boolean
  className?: string
  /** Show animated wings behind the medallion (Ollie). */
  wings?: boolean
  /** Let microphone events override the mood (listening, thinking…). */
  voiceDriven?: boolean
}) {
  const teacher = TEACHERS[id]
  const speech = useSpeechMood()
  const mood: Mood = voiceDriven && speech ? speech : baseMood
  const ring = RING[mood]
  const isOllie = id === 'ollie'
  const frameRef = useRef<HTMLDivElement>(null)
  const gaze = useGaze(isOllie, frameRef, size)

  return (
    <div className={`relative ${className}`} style={{ width: size, height: size }}>
      {/* Halo */}
      <motion.div
        className="absolute rounded-full"
        style={{ inset: -size * 0.12, background: `radial-gradient(circle, ${ring}88 0%, ${ring}00 70%)` }}
        animate={{ scale: mood === 'celebrating' || mood === 'excited' ? [1, 1.2, 1] : [1, 1.06, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: mood === 'celebrating' ? 0.8 : 2.6, repeat: Infinity }}
      />
      {mood === 'celebrating' && (
        <div className="absolute animate-spin-slow" style={{ inset: -size * 0.18 }}>
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="absolute left-1/2 top-1/2 text-xl" style={{ transform: `rotate(${i * 45}deg) translateY(${-size * 0.66}px)` }}>
              ⭐
            </span>
          ))}
        </div>
      )}
      <motion.div className="relative h-full w-full" animate={MOTION[mood]} key={mood}>
        {wings && <Wings mood={mood} size={size} />}
        <div
          ref={frameRef}
          className="relative h-full w-full overflow-hidden rounded-full"
          style={{
            border: `${Math.max(5, size * 0.045)}px solid ${ring}`,
            boxShadow: `0 0 0 ${Math.max(3, size * 0.02)}px #5a3a1f, 0 ${size * 0.05}px 0 ${Math.max(3, size * 0.025)}px #3d2614, 0 ${size * 0.1}px ${size * 0.2}px rgba(0,0,0,0.35)`,
            background: teacher.color,
            transition: 'border-color .4s',
          }}
        >
          <motion.div className="absolute inset-0" style={{ x: gaze.x, y: gaze.y, scale: isOllie ? 1.08 : 1 }}>
            <img src={portrait(id)} alt={teacher.name} draggable={false} className="h-full w-full object-cover" />
            {isOllie && <BlinkLids size={size - Math.max(5, size * 0.045) * 2} />}
          </motion.div>
          <div className="pointer-events-none absolute inset-0 rounded-full" style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 40%)' }} />
        </div>
      </motion.div>
      <Emotes mood={mood} size={size} />
      {showName && (
        <div
          className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-0.5 text-center font-extrabold text-white shadow-chunky"
          style={{ bottom: -size * 0.1, background: teacher.color, fontSize: Math.max(13, size * 0.09), border: '3px solid #fff' }}
        >
          {teacher.name}
        </div>
      )}
    </div>
  )
}

/** Principal Ollie: blinks, follows the child with her gaze, flaps her wings and reacts to the microphone. */
export function PrincipalOllie(props: Omit<Parameters<typeof Character>[0], 'id'>) {
  return <Character id="ollie" wings voiceDriven {...props} />
}

/** Speech bubble with a gentle typewriter reveal. */
export function SpeechBubble({
  text,
  tail = 'left',
  className = '',
  big = false,
}: {
  text: string
  tail?: 'left' | 'right' | 'bottom' | 'top'
  className?: string
  big?: boolean
}) {
  const [shown, setShown] = useState(0)
  useEffect(() => {
    setShown(0)
    const chars = Array.from(text)
    let i = 0
    const id = setInterval(() => {
      i += 1
      setShown(i)
      if (i >= chars.length) clearInterval(id)
    }, 28)
    return () => clearInterval(id)
  }, [text])

  const chars = Array.from(text)
  const tailCls =
    tail === 'left'
      ? 'left-[-14px] top-1/2 -translate-y-1/2 border-y-[14px] border-r-[18px] border-y-transparent border-r-cream'
      : tail === 'right'
        ? 'right-[-14px] top-1/2 -translate-y-1/2 border-y-[14px] border-l-[18px] border-y-transparent border-l-cream'
        : tail === 'top'
          ? 'top-[-16px] left-1/2 -translate-x-1/2 border-x-[14px] border-b-[18px] border-x-transparent border-b-cream'
          : 'bottom-[-16px] left-1/2 -translate-x-1/2 border-x-[14px] border-t-[18px] border-x-transparent border-t-cream'
  return (
    <motion.div
      key={text}
      initial={{ opacity: 0, scale: 0.7, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className={`relative rounded-[28px] bg-cream px-6 py-4 font-extrabold text-bark-800 ${big ? 'text-2xl md:text-4xl' : 'text-xl md:text-2xl'} ${className}`}
      style={{ boxShadow: '0 6px 0 rgba(90,58,31,0.35), 0 16px 30px rgba(43,26,14,0.25)', border: '3px solid #f1d9a8' }}
    >
      <span className={`absolute h-0 w-0 ${tailCls}`} />
      <span className="relative">
        {chars.slice(0, shown).join('')}
        <span className="opacity-0">{chars.slice(shown).join('')}</span>
      </span>
    </motion.div>
  )
}

/** A character with a speech bubble, used for quiz and lesson reactions. */
export function CharacterReaction({
  id,
  mood,
  text,
  size = 140,
  side = 'left',
}: {
  id: TeacherId
  mood: Mood
  text?: string
  size?: number
  side?: 'left' | 'right'
}) {
  return (
    <div className={`flex items-center gap-5 ${side === 'right' ? 'flex-row-reverse' : ''}`}>
      <Character id={id} mood={mood} size={size} />
      <AnimatePresence mode="wait">{text && <SpeechBubble key={text} text={text} tail={side === 'left' ? 'left' : 'right'} className="max-w-md" />}</AnimatePresence>
    </div>
  )
}
