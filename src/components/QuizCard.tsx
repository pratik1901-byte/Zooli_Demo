import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { matchChoice, spokenForms } from '../lib/answers'
import { useSpeechInput } from '../lib/stt'
import { MicButton } from './MicButton'
import type { Choice, QVisual, Question, ShapeKind } from '../data/lessons'
import type { Key } from '../i18n/strings'
import { NUMERALS } from '../i18n/strings'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'

export function Shape({ shape, color, size = 110 }: { shape: ShapeKind; color: string; size?: number }) {
  const id = `g-${shape}-${color.replace('#', '')}`
  const fill = `url(#${id})`
  const stroke = 'rgba(61,38,20,0.55)'
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="0.25" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0.85" />
        </radialGradient>
      </defs>
      <g style={{ filter: 'drop-shadow(0 5px 0 rgba(0,0,0,0.18))' }}>
        {shape === 'circle' && <circle cx="50" cy="50" r="40" fill={fill} stroke={stroke} strokeWidth="4" />}
        {shape === 'square' && <rect x="12" y="12" width="76" height="76" rx="8" fill={fill} stroke={stroke} strokeWidth="4" />}
        {shape === 'triangle' && <path d="M50 8 L92 88 L8 88 Z" fill={fill} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />}
        {shape === 'star' && <path d="M50 6 L61 37 L94 38 L68 58 L77 90 L50 71 L23 90 L32 58 L6 38 L39 37 Z" fill={fill} stroke={stroke} strokeWidth="4" strokeLinejoin="round" />}
      </g>
    </svg>
  )
}

function Apples({ n }: { n: number }) {
  const { lang } = useStore()
  const [counted, setCounted] = useState<number[]>([])
  useEffect(() => setCounted([]), [n])
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {Array.from({ length: n }).map((_, i) => {
        const order = counted.indexOf(i)
        return (
          <motion.button
            key={i}
            initial={{ y: -80, opacity: 0, rotate: -20 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            transition={{ delay: i * 0.12, type: 'spring', stiffness: 260, damping: 12 }}
            whileTap={{ scale: 0.85 }}
            onClick={() => {
              if (order >= 0) return
              sfx.pop()
              setCounted((c) => [...c, i])
            }}
            className="relative text-6xl md:text-7xl"
          >
            🍎
            <AnimatePresence>
              {order >= 0 && (
                <motion.span
                  initial={{ scale: 0, y: 0 }}
                  animate={{ scale: 1, y: -6 }}
                  className="absolute -top-5 left-1/2 grid h-9 w-9 -translate-x-1/2 place-items-center rounded-full bg-sun-400 text-xl font-extrabold text-bark-800 ring-4 ring-white"
                >
                  {NUMERALS[lang][order + 1] ?? order + 1}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        )
      })}
    </div>
  )
}

function Visual({ v }: { v: QVisual }) {
  if (v.kind === 'apples') return <Apples n={v.n} />
  if (v.kind === 'emoji')
    return (
      <motion.div className="text-8xl md:text-9xl" animate={{ y: [0, -10, 0], rotate: [0, -4, 4, 0] }} transition={{ duration: 2.4, repeat: Infinity }}>
        {v.emoji}
      </motion.div>
    )
  if (v.kind === 'add')
    return (
      <div className="flex items-center gap-3 text-5xl font-extrabold text-bark-800 md:text-6xl">
        <span className="rounded-3xl bg-white/80 px-3 py-1">{'🍎'.repeat(v.a)}</span>
        <span className="text-berry-600">+</span>
        <span className="rounded-3xl bg-white/80 px-3 py-1">{'🍏'.repeat(v.b)}</span>
        <span>=</span>
        <motion.span animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 1.2, repeat: Infinity }} className="grid h-16 w-16 place-items-center rounded-2xl bg-sun-400 ring-4 ring-white">
          ?
        </motion.span>
      </div>
    )
  if (v.kind === 'sub')
    return (
      <div className="flex items-end gap-1 text-6xl md:text-7xl">
        {Array.from({ length: v.total }).map((_, i) => {
          const flies = i >= v.total - v.gone
          return (
            <motion.span
              key={i}
              animate={flies ? { y: [0, -120], opacity: [1, 0.25], rotate: [0, 12] } : { y: [0, -6, 0] }}
              transition={flies ? { duration: 2.2, repeat: Infinity, repeatDelay: 0.8, delay: (i - (v.total - v.gone)) * 0.3 } : { duration: 2, repeat: Infinity, delay: i * 0.2 }}
            >
              🎈
            </motion.span>
          )
        })}
      </div>
    )
  return (
    <div className="flex items-center gap-3">
      <span className="mr-2 text-7xl">{v.emoji}</span>
      {v.parts.map((p, i) => (
        <motion.span
          key={i}
          className={`grid h-20 w-16 place-items-center rounded-2xl text-5xl font-extrabold md:h-24 md:w-20 ${p === '_' ? 'border-4 border-dashed border-berry-500 bg-white/60 text-berry-500' : 'bg-white text-bark-800 shadow-chunky'}`}
          animate={p === '_' ? { scale: [1, 1.08, 1] } : {}}
          transition={{ duration: 1.2, repeat: Infinity }}
        >
          {p === '_' ? '?' : p}
        </motion.span>
      ))}
    </div>
  )
}

function ChoiceFace({ c }: { c: Choice }) {
  switch (c.kind) {
    case 'shape':
      return <Shape shape={c.shape} color={c.color} />
    case 'colour':
      return (
        <div className="relative grid h-[110px] w-[110px] place-items-center rounded-full" style={{ background: `radial-gradient(circle at 35% 30%, #fff8 0%, ${c.color} 35%, ${c.color} 100%)`, boxShadow: 'inset 0 -8px 0 rgba(0,0,0,0.12)' }}>
          <span className="text-5xl">{c.emoji}</span>
        </div>
      )
    case 'emoji':
      return <span className="text-[88px] leading-none">{c.emoji}</span>
    case 'text':
      return (
        <div className="flex flex-col items-center">
          {c.emoji && <span className="text-6xl leading-none">{c.emoji}</span>}
          <span className="text-6xl font-extrabold leading-tight text-bark-800 md:text-7xl">{c.text}</span>
        </div>
      )
  }
}

export function QuizCard({
  q,
  onCorrect,
  onWrong,
}: {
  q: Question
  onCorrect: (el: HTMLElement) => void
  onWrong: (wrongCount: number) => void
}) {
  const { t, lang } = useStore()
  const [wrong, setWrong] = useState<number[]>([])
  const [solved, setSolved] = useState(false)
  const [shake, setShake] = useState<number | null>(null)
  const [heard, setHeard] = useState<string | null>(null)
  const btns = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    setWrong([])
    setSolved(false)
    setHeard(null)
  }, [q])

  function choose(i: number, el: HTMLElement) {
    if (solved || wrong.includes(i)) return
    if (i === q.answer) {
      setSolved(true)
      onCorrect(el)
    } else {
      const n = wrong.length + 1
      setWrong((w) => [...w, i])
      setShake(i)
      setTimeout(() => setShake(null), 520)
      onWrong(n)
    }
  }

  // Answer by voice: match what the child said against each choice, in English or the chosen language.
  const forms = q.choices.map((c) => {
    const names = (k: Key) => [t(k), k]
    if (c.kind === 'shape') return spokenForms(c.shape, names(c.shape))
    if (c.kind === 'colour') return spokenForms(t(c.name), [c.name])
    if (c.kind === 'emoji') return c.name ? spokenForms(t(c.name), [c.name]) : []
    return spokenForms(c.text)
  })
  const stt = useSpeechInput(lang, (transcript) => {
    setHeard(transcript)
    const i = matchChoice(transcript, forms)
    if (i >= 0 && btns.current[i]) choose(i, btns.current[i]!)
  })

  const prompt = t(q.prompt, q.promptVar ? { x: t(q.promptVar) } : undefined)

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <motion.h2
        key={prompt}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-storybook text-center text-4xl font-extrabold md:text-5xl"
      >
        {prompt}
      </motion.h2>

      {q.visual && (
        <div className="parchment rounded-[32px] px-6 py-4">
          <Visual v={q.visual} />
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-4 md:gap-6">
        {q.choices.map((c, i) => {
          const isWrong = wrong.includes(i)
          const isAnswer = i === q.answer
          const glowHint = !solved && wrong.length >= 2 && isAnswer
          return (
            <motion.button
              key={i}
              initial={{ scale: 0, rotate: -12 }}
              animate={
                shake === i
                  ? { x: [0, -14, 14, -10, 10, 0], rotate: [0, -4, 4, 0], scale: 1 }
                  : solved && isAnswer
                    ? { scale: [1, 1.18, 1.1], y: -10, rotate: 0 }
                    : glowHint
                      ? { scale: [1, 1.06, 1], rotate: 0 }
                      : { scale: 1, rotate: 0, x: 0 }
              }
              transition={shake === i ? { duration: 0.5 } : glowHint ? { duration: 1, repeat: Infinity } : { type: 'spring', stiffness: 260, damping: 16, delay: solved ? 0 : 0.1 + i * 0.08 }}
              whileHover={!solved && !isWrong ? { y: -8, scale: 1.05 } : undefined}
              whileTap={!solved && !isWrong ? { scale: 0.92 } : undefined}
              disabled={solved || isWrong}
              ref={(el) => (btns.current[i] = el)}
              data-choice={i}
              onClick={(e) => choose(i, e.currentTarget)}
              className="relative grid h-40 w-40 place-items-center rounded-[34px] md:h-48 md:w-48"
              style={{
                background: solved && isAnswer ? 'linear-gradient(180deg,#eaffdc,#c9f0a8)' : '#fffaf0',
                border: `6px solid ${solved && isAnswer ? '#58b947' : glowHint ? '#ffc21a' : '#fff'}`,
                boxShadow: solved && isAnswer ? '0 8px 0 #2f7a2c, 0 0 40px 10px rgba(127,211,95,0.7)' : glowHint ? '0 8px 0 #c67c00, 0 0 30px 8px rgba(255,194,26,0.7)' : '0 8px 0 #d9b48a, 0 18px 30px rgba(43,26,14,0.25)',
                opacity: isWrong ? 0.45 : 1,
                filter: isWrong ? 'grayscale(0.7)' : 'none',
              }}
            >
              <ChoiceFace c={c} />
              {solved && isAnswer && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-3 -top-3 grid h-12 w-12 place-items-center rounded-full bg-leaf-500 text-2xl font-extrabold text-white ring-4 ring-white">
                  ✓
                </motion.span>
              )}
            </motion.button>
          )
        })}
      </div>

      {!solved && (
        <div className="flex flex-col items-center gap-1">
          <MicButton status={stt.status} level={stt.level} onPress={stt.toggle} size={64} label={t('sayAnswer')} />
          <AnimatePresence>
            {heard && (
              <motion.div key={heard} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-full bg-white/90 px-4 text-lg font-bold text-bark-700">
                🗣️ {t('youSaid')}: “{heard}”
              </motion.div>
            )}
          </AnimatePresence>
          {stt.error && <div className="rounded-full bg-white/90 px-3 text-base font-bold text-berry-600">{stt.error === 'denied' ? t('micDenied') : t('sttError')}</div>}
        </div>
      )}
    </div>
  )
}
