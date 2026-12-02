import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { GameButton } from '../components/GameButton'
import { MicButton } from '../components/MicButton'
import { useSpeechInput } from '../lib/stt'
import { SparkIcon } from '../components/Icons'
import { GRADES, type Grade } from '../data/lessons'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'

export function NameStep({ onDone, onTyping }: { onDone: () => void; onTyping: (typing: boolean) => void }) {
  const { t, name, dispatch, lang } = useStore()
  const inputRef = useRef<HTMLInputElement>(null)
  // Spoken name → "My name is Aarav." → "Aarav"
  const stt = useSpeechInput(lang, (transcript) => {
    const words = transcript.replace(/[.,!?।]/g, ' ').trim().split(/\s+/)
    const spoken = words.length > 2 ? words[words.length - 1] : words.join(' ')
    const clean = spoken.charAt(0).toUpperCase() + spoken.slice(1)
    dispatch({ type: 'name', name: clean.slice(0, 16) })
    sfx.sparkle()
  })
  const idle = useRef<number>()
  useEffect(() => {
    const id = setTimeout(() => inputRef.current?.focus(), 500)
    return () => clearTimeout(id)
  }, [])
  const ok = name.trim().length > 0
  return (
    <motion.form
      initial={{ opacity: 0, y: 40, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -40, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 200, damping: 18 }}
      className="flex w-full max-w-2xl flex-col items-center gap-5"
      onSubmit={(e) => {
        e.preventDefault()
        if (ok) onDone()
      }}
    >
      <div className="flex w-full items-center gap-3">
      <div className="wood flex-1 rounded-[36px] p-3">
        <input
          ref={inputRef}
          value={name}
          maxLength={16}
          onChange={(e) => {
            dispatch({ type: 'name', name: e.target.value.replace(/^\s+/, '') })
            sfx.trace()
            onTyping(true)
            window.clearTimeout(idle.current)
            idle.current = window.setTimeout(() => onTyping(false), 900)
          }}
          placeholder={t('namePlaceholder')}
          aria-label={t('askName')}
          className="w-full rounded-[26px] bg-cream px-6 py-4 text-center text-4xl font-extrabold text-bark-800 placeholder:text-bark-300 focus:outline-none md:text-5xl"
          style={{ boxShadow: 'inset 0 5px 0 rgba(122,81,48,0.2)' }}
        />
      </div>
        <MicButton status={stt.status} level={stt.level} onPress={stt.toggle} size={76} label={t('sayName')} />
      </div>
      {stt.error && <div className="rounded-full bg-white/90 px-4 text-lg font-bold text-berry-600">{stt.error === 'denied' ? t('micDenied') : t('sttError')}</div>}
      <GameButton type="submit" size="xl" disabled={!ok} wiggle={ok}>
        {t('letsGo')} ➜
      </GameButton>
    </motion.form>
  )
}

function GradeArt({ icon }: { icon: 'sprout' | 'bloom' | 'tree' }) {
  if (icon === 'sprout')
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <ellipse cx="50" cy="82" rx="34" ry="10" fill="#7a5130" />
        <path d="M50 80 V48" stroke="#2f7a2c" strokeWidth="6" strokeLinecap="round" />
        <path d="M50 56 C30 58 22 40 26 30 C40 30 50 40 50 56 Z" fill="#7fd35f" stroke="#2f7a2c" strokeWidth="3" />
        <path d="M50 50 C66 52 78 36 74 24 C60 24 50 34 50 50 Z" fill="#58b947" stroke="#2f7a2c" strokeWidth="3" />
      </svg>
    )
  if (icon === 'bloom')
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <path d="M50 88 V52" stroke="#2f7a2c" strokeWidth="6" strokeLinecap="round" />
        <path d="M50 74 C36 76 30 64 32 58 C42 58 50 64 50 74 Z" fill="#58b947" />
        {[0, 60, 120, 180, 240, 300].map((a) => (
          <ellipse key={a} cx="50" cy="22" rx="11" ry="17" fill="#ffb3c7" stroke="#e2445c" strokeWidth="2.5" transform={`rotate(${a} 50 38)`} />
        ))}
        <circle cx="50" cy="38" r="11" fill="#ffd54f" stroke="#c67c00" strokeWidth="3" />
      </svg>
    )
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <path d="M44 92 L46 58 H54 L56 92 Z" fill="#7a5130" stroke="#4a2e17" strokeWidth="3" />
      <circle cx="50" cy="40" r="28" fill="#58b947" stroke="#2f7a2c" strokeWidth="3" />
      <circle cx="30" cy="50" r="16" fill="#7fd35f" stroke="#2f7a2c" strokeWidth="3" />
      <circle cx="70" cy="50" r="16" fill="#7fd35f" stroke="#2f7a2c" strokeWidth="3" />
      <circle cx="40" cy="32" r="4" fill="#ff5c75" />
      <circle cx="62" cy="38" r="4" fill="#ff5c75" />
      <circle cx="50" cy="52" r="4" fill="#ffd54f" />
    </svg>
  )
}

function GradeCard({ g, index, picked, onPick }: { g: (typeof GRADES)[number]; index: number; picked: Grade | null; onPick: () => void }) {
  const { t } = useStore()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), { stiffness: 200, damping: 15 })
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), { stiffness: 200, damping: 15 })
  const isPicked = picked === g.id
  const faded = picked && !isPicked

  return (
    <motion.button
      initial={{ y: 200, opacity: 0, rotate: (index - 1) * 8 }}
      animate={isPicked ? { y: -20, opacity: 1, scale: 1.12, rotate: 0 } : { y: 0, opacity: faded ? 0.3 : 1, scale: faded ? 0.88 : 1, rotate: (index - 1) * 3 }}
      transition={{ type: 'spring', stiffness: 180, damping: 15, delay: picked ? 0 : 0.15 * index }}
      whileHover={picked ? undefined : { y: -16, scale: 1.05, rotate: 0 }}
      whileTap={picked ? undefined : { scale: 0.95 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width - 0.5)
        my.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onPointerLeave={() => {
        mx.set(0)
        my.set(0)
      }}
      onClick={() => !picked && onPick()}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      className="relative flex w-[30vw] min-w-[104px] max-w-[250px] flex-col items-center overflow-hidden rounded-[36px] pb-5 pt-4"
    >
      <div
        className="absolute inset-0"
        style={{ background: `linear-gradient(180deg, ${g.color} 0%, ${g.dark} 100%)`, border: '6px solid #fff', borderRadius: 36, boxShadow: `0 10px 0 ${g.dark}, 0 24px 40px rgba(0,0,0,0.35)` }}
      />
      <div className="absolute inset-x-0 top-0 h-1/2 rounded-t-[36px] bg-gradient-to-b from-white/35 to-transparent" />
      <div className="relative h-24 w-24 rounded-full bg-white/90 p-2 shadow-inner md:h-32 md:w-32">
        <motion.div className="h-full w-full" animate={{ y: [0, -4, 0], rotate: [0, -3, 3, 0] }} transition={{ duration: 2.6, repeat: Infinity, delay: index * 0.3 }}>
          <GradeArt icon={g.icon} />
        </motion.div>
      </div>
      <div className="relative mt-2 text-4xl font-extrabold text-white md:text-5xl" style={{ textShadow: `0 4px 0 ${g.dark}` }}>
        {g.label}
      </div>
      <div className="relative text-lg font-extrabold text-white/95 md:text-xl">{t(g.world)}</div>
      <div className="relative mt-1 rounded-full bg-black/20 px-3 text-sm font-bold text-white md:text-base">{t(g.age)}</div>
      <div className="relative mt-2 flex gap-1">
        {[0, 1, 2].map((i) => (
          <SparkIcon key={i} size={26} dim={i > index} />
        ))}
      </div>
    </motion.button>
  )
}

export function GradeSelect({ onPick }: { onPick: (g: Grade) => void }) {
  const [picked, setPicked] = useState<Grade | null>(null)
  return (
    <motion.div className="flex flex-wrap justify-center gap-4 md:gap-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: 40 }}>
      {GRADES.map((g, i) => (
        <GradeCard
          key={g.id}
          g={g}
          index={i}
          picked={picked}
          onPick={() => {
            sfx.correct()
            setPicked(g.id)
            onPick(g.id)
          }}
        />
      ))}
    </motion.div>
  )
}
