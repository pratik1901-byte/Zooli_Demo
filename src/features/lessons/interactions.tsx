import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState, type ReactNode } from 'react'
import { GameButton } from '../../components/GameButton'
import { CheckIcon } from '../../components/Icons'
import { starBurst } from '../../lib/fx'
import { sfx } from '../../lib/sound'
import { useStore } from '../../state/store'
import type { StageApi } from './LessonShell'

/**
 * Interactive building blocks shared by the three sample lessons.
 *
 * Two rules hold everywhere in here:
 *   1. Everything works by tapping. Dragging is an extra, never the only way in.
 *   2. A wrong tap costs nothing. The piece wiggles, the teacher offers a nudge,
 *      and the child keeps going — no lives, no score, no scolding.
 */

/**
 * A stable shuffle, worked out once so the layout never jumps between renders.
 *
 * Callers build their item arrays inline, so the array identity changes on
 * every render. The memo therefore keys on the items' ids, not the array.
 */
function useShuffled<T extends { id: string }>(items: T[], seed: number) {
  const key = items.map((i) => i.id).join('|')
  return useMemo(() => {
    const out = [...items]
    let s = seed
    for (let i = out.length - 1; i > 0; i--) {
      s = (s * 1103515245 + 12345) & 0x7fffffff
      const j = s % (i + 1)
      ;[out[i], out[j]] = [out[j], out[i]]
    }
    return out
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, seed])
}

/** Short instruction line above an activity. Kept to one sentence. */
export function Instruction({ children }: { children: ReactNode }) {
  return (
    <h3 className="text-storybook max-w-2xl text-center text-2xl font-extrabold md:text-3xl">{children}</h3>
  )
}

/** The "all done, carry on" button every activity ends with. */
export function DoneButton({ onClick, accent, dark }: { onClick: () => void; accent: string; dark: string }) {
  const { t } = useStore()
  return (
    <motion.div initial={{ scale: 0, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
      <GameButton size="lg" color={accent} dark={dark} wiggle onClick={onClick}>
        {t('nextStage')} ➜
      </GameButton>
    </motion.div>
  )
}

// ------------------------------------------------------------------ Sorter

export type SortItem = {
  id: string
  /** The id of the slot this item belongs in. */
  slot: string
  /** Spoken and read out when the item lands. */
  label: string
  render: ReactNode
}

export type SortSlot = {
  id: string
  label: string
  /** `filled` is true once its item has landed. */
  render: (filled: boolean) => ReactNode
}

/**
 * Put each loose piece into the hole it belongs in — by tapping the piece then
 * the hole, or by dragging it across. Used for shapes into outlines (Pre-KG)
 * and egg clutches into numbered nests (UKG).
 */
export function Sorter({
  items,
  slots,
  api,
  accent,
  dark,
  seed = 7,
  hint,
}: {
  items: SortItem[]
  slots: SortSlot[]
  api: StageApi
  accent: string
  dark: string
  seed?: number
  /** Said by the teacher when a piece goes in the wrong hole. */
  hint?: string
}) {
  const { t } = useStore()
  const loose = useShuffled(items, seed)
  const [placed, setPlaced] = useState<string[]>([])
  const [picked, setPicked] = useState<string | null>(null)
  const [wobble, setWobble] = useState<string | null>(null)
  const allIn = placed.length === items.length

  function tryPlace(itemId: string, slotId: string) {
    const item = items.find((i) => i.id === itemId)
    if (!item || placed.includes(itemId)) return
    if (item.slot === slotId) {
      sfx.correct()
      starBurst({ x: 0.5, y: 0.45 })
      setPlaced((p) => [...p, itemId])
      setPicked(null)
      api.react('happy', t('matchedIt'))
    } else {
      // Wrong hole: a wiggle and a kind word, nothing more.
      sfx.gentle()
      api.slip()
      setWobble(slotId)
      window.setTimeout(() => setWobble(null), 520)
      api.react('encouraging', hint ?? t('notYet'))
    }
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      {/* The holes */}
      <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6">
        {slots.map((s) => {
          const filled = placed.some((id) => items.find((i) => i.id === id)?.slot === s.id)
          return (
            <motion.button
              key={s.id}
              data-slot={s.id}
              aria-label={s.label}
              onClick={() => picked && tryPlace(picked, s.id)}
              animate={wobble === s.id ? { x: [0, -12, 12, -8, 8, 0] } : { x: 0 }}
              transition={{ duration: 0.5 }}
              whileHover={picked && !filled ? { scale: 1.06, y: -4 } : undefined}
              className="relative grid h-32 w-32 place-items-center rounded-[28px] md:h-40 md:w-40"
              style={{
                background: filled ? 'linear-gradient(180deg,#eaffdc,#c9f0a8)' : 'rgba(255,255,255,0.32)',
                border: `6px ${filled ? 'solid #58b947' : 'dashed rgba(255,255,255,0.9)'}`,
                boxShadow: filled ? '0 7px 0 #2f7a2c' : picked ? `0 0 26px 8px ${accent}99` : 'inset 0 6px 14px rgba(0,0,0,0.2)',
              }}
            >
              {s.render(filled)}
              {filled && (
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-2 -top-2 grid h-9 w-9 place-items-center rounded-full bg-leaf-500 ring-4 ring-white">
                  <CheckIcon size={18} />
                </motion.span>
              )}
            </motion.button>
          )
        })}
      </div>

      {/* The loose pieces */}
      <div className="flex min-h-[120px] flex-wrap items-center justify-center gap-3 md:gap-5">
        <AnimatePresence>
          {loose
            .filter((i) => !placed.includes(i.id))
            .map((i) => (
              <motion.button
                key={i.id}
                aria-label={i.label}
                layout
                drag
                dragSnapToOrigin
                dragElastic={0.35}
                onDragEnd={(_, info) => {
                  const el = document.elementFromPoint(info.point.x, info.point.y)
                  const slot = el?.closest('[data-slot]')?.getAttribute('data-slot')
                  if (slot) tryPlace(i.id, slot)
                }}
                onClick={() => {
                  sfx.tap()
                  setPicked((p) => (p === i.id ? null : i.id))
                }}
                initial={{ scale: 0, rotate: -12 }}
                animate={picked === i.id ? { scale: 1.14, y: -12, rotate: 0 } : { scale: 1, y: 0, rotate: 0 }}
                exit={{ scale: 0, opacity: 0 }}
                whileTap={{ scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="grid h-28 w-28 cursor-grab touch-none place-items-center rounded-[26px] active:cursor-grabbing md:h-32 md:w-32"
                style={{
                  background: '#fffaf0',
                  border: `6px solid ${picked === i.id ? accent : '#fff'}`,
                  boxShadow: picked === i.id ? `0 8px 0 ${dark}, 0 0 30px 10px ${accent}aa` : '0 8px 0 #d9b48a',
                }}
              >
                {i.render}
              </motion.button>
            ))}
        </AnimatePresence>
      </div>

      {allIn ? (
        <div className="flex flex-col items-center gap-3">
          <div className="text-storybook text-2xl font-extrabold">🎉 {t('allMatched')}</div>
          <DoneButton accent={accent} dark={dark} onClick={api.next} />
        </div>
      ) : (
        <span className="rounded-full bg-white/85 px-4 py-0.5 text-lg font-bold text-bark-700">
          {placed.length}/{items.length}
        </span>
      )}
    </div>
  )
}

// --------------------------------------------------------------- PairMatcher

export type MatchPair = {
  id: string
  label: string
  left: ReactNode
  right: ReactNode
}

/**
 * Two rows that belong together: tap one side, then its partner.
 * Used for big letters to small letters, and pictures to their first letter.
 */
export function PairMatcher({
  pairs,
  api,
  accent,
  dark,
  leftTitle,
  rightTitle,
  seed = 11,
}: {
  pairs: MatchPair[]
  api: StageApi
  accent: string
  dark: string
  leftTitle: string
  rightTitle: string
  seed?: number
}) {
  const { t } = useStore()
  const lefts = useShuffled(pairs, seed)
  const rights = useShuffled(pairs, seed + 29)
  const [matched, setMatched] = useState<string[]>([])
  const [picked, setPicked] = useState<string | null>(null)
  const [shake, setShake] = useState<string | null>(null)
  const allDone = matched.length === pairs.length

  function choose(side: 'left' | 'right', id: string) {
    if (matched.includes(id)) return
    if (side === 'left') {
      sfx.tap()
      setPicked((prev) => (prev === id ? null : id))
      return
    }
    if (!picked) {
      // Nudge: pick from the top row first.
      sfx.tap()
      api.react('thinking', `${leftTitle} 👆`)
      return
    }
    if (picked === id) {
      sfx.correct()
      starBurst({ x: 0.5, y: 0.5 })
      setMatched((m) => [...m, id])
      setPicked(null)
      api.react('happy', t('matchedIt'))
    } else {
      sfx.gentle()
      api.slip()
      setShake(id)
      window.setTimeout(() => setShake(null), 520)
      api.react('encouraging', t('notYet'))
    }
  }

  const tile = (side: 'left' | 'right', p: MatchPair) => {
    const done = matched.includes(p.id)
    const lit = side === 'left' && picked === p.id
    return (
      <motion.button
        key={`${side}-${p.id}`}
        aria-label={p.label}
        disabled={done}
        onClick={() => choose(side, p.id)}
        animate={shake === p.id && side === 'right' ? { x: [0, -12, 12, -8, 8, 0] } : lit ? { scale: 1.12, y: -10 } : { scale: 1, y: 0, x: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        whileTap={done ? undefined : { scale: 0.93 }}
        className="relative grid h-24 w-24 place-items-center rounded-[24px] md:h-28 md:w-28"
        style={{
          background: done ? 'linear-gradient(180deg,#eaffdc,#c9f0a8)' : '#fffaf0',
          border: `5px solid ${done ? '#58b947' : lit ? accent : '#fff'}`,
          boxShadow: done ? '0 6px 0 #2f7a2c' : lit ? `0 7px 0 ${dark}, 0 0 26px 8px ${accent}aa` : '0 6px 0 #d9b48a',
          opacity: done ? 0.92 : 1,
        }}
      >
        {side === 'left' ? p.left : p.right}
        {done && (
          <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -right-2 -top-2 grid h-8 w-8 place-items-center rounded-full bg-leaf-500 ring-4 ring-white">
            <CheckIcon size={16} />
          </motion.span>
        )}
      </motion.button>
    )
  }

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex flex-col items-center gap-1">
        <span className="rounded-full bg-white/85 px-4 text-base font-extrabold text-bark-700">{leftTitle}</span>
        <div className="flex flex-wrap justify-center gap-2 md:gap-4">{lefts.map((p) => tile('left', p))}</div>
      </div>
      <motion.span className="text-3xl" animate={{ y: [0, 6, 0] }} transition={{ duration: 1.6, repeat: Infinity }} aria-hidden>
        ⬇️
      </motion.span>
      <div className="flex flex-col items-center gap-1">
        <div className="flex flex-wrap justify-center gap-2 md:gap-4">{rights.map((p) => tile('right', p))}</div>
        <span className="rounded-full bg-white/85 px-4 text-base font-extrabold text-bark-700">{rightTitle}</span>
      </div>

      {allDone ? (
        <div className="flex flex-col items-center gap-3">
          <div className="text-storybook text-2xl font-extrabold">🎉 {t('allMatched')}</div>
          <DoneButton accent={accent} dark={dark} onClick={api.next} />
        </div>
      ) : (
        <span className="rounded-full bg-white/85 px-4 py-0.5 text-lg font-bold text-bark-700">
          {matched.length}/{pairs.length}
        </span>
      )}
    </div>
  )
}

// ------------------------------------------------------------- TapToLearn

export type LearnTile = {
  id: string
  label: string
  sub?: string
  color: string
  render: (lit: boolean) => ReactNode
}

/**
 * The Learn stage: a row of things to tap. Each tap says the name aloud and
 * lights the tile up. Once every tile has been heard, the way on opens.
 */
export function TapToLearn({ tiles, api, accent, dark }: { tiles: LearnTile[]; api: StageApi; accent: string; dark: string }) {
  const [heard, setHeard] = useState<string[]>([])
  const all = heard.length === tiles.length

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex flex-wrap items-end justify-center gap-3 md:gap-6">
        {tiles.map((tile, i) => {
          const lit = heard.includes(tile.id)
          return (
            <motion.button
              key={tile.id}
              aria-label={tile.label}
              onClick={() => {
                sfx.pop()
                api.react('happy', tile.sub ? `${tile.label} — ${tile.sub}` : tile.label)
                setHeard((h) => (h.includes(tile.id) ? h : [...h, tile.id]))
              }}
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.1, type: 'spring', stiffness: 220, damping: 16 }}
              whileHover={{ y: -8, scale: 1.05 }}
              whileTap={{ scale: 0.92 }}
              className="flex w-28 flex-col items-center gap-1 rounded-[28px] px-2 py-3 md:w-32"
              style={{
                background: '#fffaf0',
                border: `6px solid ${lit ? tile.color : '#fff'}`,
                boxShadow: lit ? `0 8px 0 ${tile.color}, 0 0 28px 8px ${tile.color}77` : '0 8px 0 #d9b48a',
              }}
            >
              {tile.render(lit)}
              <span className="text-xl font-extrabold leading-tight text-bark-800">{tile.label}</span>
              {tile.sub && <span className="text-sm font-bold text-bark-600">{tile.sub}</span>}
            </motion.button>
          )
        })}
      </div>
      {all && <DoneButton accent={accent} dark={dark} onClick={api.next} />}
    </div>
  )
}
