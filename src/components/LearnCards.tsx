import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { Key } from '../i18n/strings'
import { NUMERALS } from '../i18n/strings'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'
import { GameButton } from './GameButton'
import { SparkIcon } from './Icons'

type Card = { id: string; front: React.ReactNode; label: string; sub?: string; color: string; back?: React.ReactNode }

export function LearnCards({ set, onDone, onReact }: { set: 'colours' | 'letters' | 'numbers' | 'opposites'; onDone: () => void; onReact: (text: string) => void }) {
  const { t, lang } = useStore()
  const [seen, setSeen] = useState<string[]>([])
  const [flipped, setFlipped] = useState<string[]>([])

  useEffect(() => {
    onReact(t('learnTap'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t])

  const cards: Card[] = (() => {
    if (set === 'colours') {
      const c: [Key, string, string][] = [
        ['red', '#ff4d5e', '🍎'],
        ['yellow', '#ffc21a', '☀️'],
        ['blue', '#33aaf0', '🐳'],
        ['green', '#58b947', '🐸'],
      ]
      return c.map(([k, color, emoji]) => ({
        id: k,
        color,
        label: t(k),
        front: (
          <div className="grid h-28 w-28 place-items-center rounded-full md:h-32 md:w-32" style={{ background: `radial-gradient(circle at 35% 30%, #fff9 0%, ${color} 40%)`, boxShadow: 'inset 0 -10px 0 rgba(0,0,0,0.12)' }}>
            <span className="text-6xl">{emoji}</span>
          </div>
        ),
      }))
    }
    if (set === 'letters') {
      const l: [string, string, Key, string][] = [
        ['A', '🍎', 'wApple', '#ff5c75'],
        ['B', '⚽', 'wBall', '#33aaf0'],
        ['C', '🐱', 'wCat', '#ff8a3d'],
        ['D', '🐶', 'wDog', '#9b6fd8'],
        ['E', '🐘', 'wElephant', '#58b947'],
      ]
      const englishWord: Record<string, string> = { wApple: 'Apple', wBall: 'Ball', wCat: 'Cat', wDog: 'Dog', wElephant: 'Elephant' }
      return l.map(([letter, emoji, word, color]) => ({
        id: letter,
        color,
        label: `${letter} · ${englishWord[word]}`,
        sub: lang !== 'en' ? t(word) : undefined,
        front: (
          <div className="flex items-center gap-1">
            <span className="text-7xl font-extrabold md:text-8xl" style={{ color, textShadow: '0 4px 0 rgba(0,0,0,0.15)' }}>
              {letter}
            </span>
            <span className="text-5xl md:text-6xl">{emoji}</span>
          </div>
        ),
      }))
    }
    if (set === 'numbers') {
      const colors = ['#ff5c75', '#ff8a3d', '#ffc21a', '#58b947', '#33aaf0']
      return [1, 2, 3, 4, 5].map((n, i) => ({
        id: String(n),
        color: colors[i],
        label: String(n),
        sub: lang !== 'en' ? NUMERALS[lang][n] : undefined,
        front: (
          <div className="flex flex-col items-center">
            <span className="text-7xl font-extrabold leading-none md:text-8xl" style={{ color: colors[i], textShadow: '0 4px 0 rgba(0,0,0,0.15)' }}>
              {n}
            </span>
            <div className="mt-1 flex flex-wrap justify-center gap-0.5" style={{ maxWidth: 120 }}>
              {Array.from({ length: n }).map((_, k) => (
                <SparkIcon key={k} size={22} />
              ))}
            </div>
          </div>
        ),
      }))
    }
    const o: [string, string, string, string, string][] = [
      ['BIG', '🐘', 'SMALL', '🐜', '#9b6fd8'],
      ['HOT', '🔥', 'COLD', '🧊', '#ff5c75'],
      ['HAPPY', '😊', 'SAD', '😢', '#ffc21a'],
      ['UP', '🎈', 'DOWN', '🍂', '#33aaf0'],
    ]
    return o.map(([a, ea, b, eb, color]) => ({
      id: a,
      color,
      label: `${a} ↔ ${b}`,
      front: (
        <div className="flex flex-col items-center">
          <span className="text-7xl">{ea}</span>
          <span className="text-3xl font-extrabold" style={{ color }}>
            {a}
          </span>
        </div>
      ),
      back: (
        <div className="flex flex-col items-center">
          <span className="text-7xl">{eb}</span>
          <span className="text-3xl font-extrabold" style={{ color }}>
            {b}
          </span>
        </div>
      ),
    }))
  })()

  const allSeen = cards.every((c) => seen.includes(c.id))

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex flex-wrap justify-center gap-4 md:gap-6">
        {cards.map((c, i) => {
          const isSeen = seen.includes(c.id)
          const isFlipped = flipped.includes(c.id)
          return (
            <motion.button
              key={c.id}
              initial={{ y: 60, opacity: 0, rotate: i % 2 ? 6 : -6 }}
              animate={{ y: 0, opacity: 1, rotate: isFlipped ? 0 : i % 2 ? 2 : -2, rotateY: isFlipped ? 180 : 0 }}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 200, damping: 16 }}
              whileHover={{ y: -10, scale: 1.04 }}
              whileTap={{ scale: 0.93 }}
              onClick={() => {
                sfx.pop()
                if (!isSeen) setSeen((s) => [...s, c.id])
                if (c.back) setFlipped((f) => (f.includes(c.id) ? f.filter((x) => x !== c.id) : [...f, c.id]))
              }}
              className="relative flex h-56 w-44 flex-col items-center justify-center gap-2 rounded-[32px] md:h-64 md:w-52"
              style={{ background: '#fffaf0', border: `6px solid ${isSeen ? c.color : '#fff'}`, boxShadow: `0 8px 0 ${isSeen ? c.color : '#d9b48a'}, 0 18px 30px rgba(43,26,14,0.25)`, transformStyle: 'preserve-3d' }}
            >
              <div style={{ transform: isFlipped ? 'rotateY(180deg)' : undefined }} className="flex flex-col items-center gap-2">
                {isFlipped && c.back ? c.back : c.front}
                {!c.back && <span className="text-2xl font-extrabold text-bark-800">{c.label}</span>}
                {c.sub && (
                  <span className="rounded-full px-3 text-xl font-extrabold text-white" style={{ background: c.color }}>
                    {c.sub}
                  </span>
                )}
              </div>
              {isSeen && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-3 -top-3" style={{ transform: isFlipped ? 'rotateY(180deg)' : undefined }}>
                  <SparkIcon size={42} />
                </motion.span>
              )}
              {c.back && !isFlipped && <span className="absolute bottom-2 text-sm font-bold text-bark-500">↻</span>}
            </motion.button>
          )
        })}
      </div>
      <motion.div animate={{ opacity: allSeen ? 1 : 0.4, scale: allSeen ? 1 : 0.95 }}>
        <GameButton size="xl" disabled={!allSeen} wiggle={allSeen} onClick={onDone}>
          {t('next')} ➜
        </GameButton>
      </motion.div>
    </div>
  )
}
