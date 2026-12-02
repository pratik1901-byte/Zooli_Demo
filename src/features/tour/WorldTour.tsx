import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { PrincipalOllie, SpeechBubble } from '../../components/Character'
import { GameButton } from '../../components/GameButton'
import { gsap } from '../../lib/gsap'
import { sfx } from '../../lib/sound'
import { useStore } from '../../state/store'
import type { Key } from '../../i18n/strings'

/**
 * The little tour a child gets the first time they arrive in the world:
 * "this is where your classes are, this is your treasure, this is me".
 *
 * Each step points at something really on screen — it finds it by its
 * `data-tour` name and lifts it out of a dimmed overlay with a glowing ring,
 * so the child is always looking at the real thing rather than a picture of
 * it. A step whose target is not on screen (a narrow layout hides some of
 * them) is skipped, never shown empty.
 */

type Step = { target: string; text: Key; pad?: number; round?: boolean }

const STEPS: Step[] = [
  // Ollie meets the child on the other side of the storm, then shows them round.
  { target: 'ollie', text: 'teleportArrive', pad: 12 },
  { target: 'classes', text: 'tourClasses', pad: 14 },
  { target: 'progress', text: 'tourProgress', pad: 10 },
  { target: 'wonder', text: 'tourWonder', pad: 8 },
  { target: 'treasure', text: 'tourTreasure', pad: 6, round: true },
  { target: 'stats', text: 'tourStats', pad: 6 },
]

type Box = { left: number; top: number; width: number; height: number }

function boxOf(target: string, pad: number): Box | null {
  const el = document.querySelector(`[data-tour="${target}"]`)
  if (!el) return null
  const r = el.getBoundingClientRect()
  if (r.width < 4 || r.height < 4) return null
  // Keep the cut-out inside the viewport, or the ring hangs off the edge.
  const left = Math.max(4, r.left - pad)
  const top = Math.max(4, r.top - pad)
  return {
    left,
    top,
    width: Math.min(window.innerWidth - left - 4, r.width + pad * 2),
    height: Math.min(window.innerHeight - top - 4, r.height + pad * 2),
  }
}

export function WorldTour({ onDone }: { onDone: () => void }) {
  const { t } = useStore()
  const [at, setAt] = useState(0)
  const [box, setBox] = useState<Box | null>(null)
  const [done, setDone] = useState(false)
  const spot = useRef<HTMLDivElement>(null)

  // Find the current step's target, skipping any that this layout does not show.
  useEffect(() => {
    if (done) return
    let i = at
    let found: Box | null = null
    while (i < STEPS.length && !found) {
      found = boxOf(STEPS[i].target, STEPS[i].pad ?? 10)
      if (!found) i += 1
    }
    if (!found) return setDone(true)
    if (i !== at) return setAt(i)
    setBox(found)
  }, [at, done])

  // Glide the spotlight from one thing to the next instead of jumping.
  useEffect(() => {
    if (!box || !spot.current) return
    gsap.to(spot.current, { ...box, duration: 0.55, ease: 'power3.inOut', overwrite: 'auto' })
  }, [box])

  // Follow the target if the window changes shape mid-tour.
  useEffect(() => {
    const on = () => setBox(boxOf(STEPS[at].target, STEPS[at].pad ?? 10))
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [at])

  const step = STEPS[at]
  const last = at >= STEPS.length - 1
  // Ollie stands clear of whatever is being pointed at.
  const bottomHalf = box ? box.top + box.height / 2 > window.innerHeight * 0.55 : false

  function next() {
    sfx.pop()
    if (done || last) {
      setDone(true)
      return
    }
    setAt((i) => i + 1)
  }

  return (
    <div className="fixed inset-0 z-[120]" role="dialog" aria-label="Zooli tour">
      {/* Dimmed everywhere except the thing we are talking about. */}
      <div
        ref={spot}
        className="pointer-events-none absolute rounded-[28px]"
        style={{
          left: box?.left ?? window.innerWidth / 2,
          top: box?.top ?? window.innerHeight / 2,
          width: box?.width ?? 10,
          height: box?.height ?? 10,
          boxShadow: '0 0 0 9999px rgba(12,7,22,0.74)',
          border: '4px solid rgba(255,226,122,0.95)',
          transition: 'border-radius .3s',
          borderRadius: step?.round ? 999 : 28,
        }}
      >
        <motion.span
          className="absolute -inset-2 rounded-[32px]"
          style={{ border: '3px solid rgba(255,213,79,0.55)' }}
          animate={{ opacity: [0.2, 0.9, 0.2], scale: [1, 1.04, 1] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />
      </div>

      {/* Ollie explains, well clear of the highlight. */}
      <AnimatePresence mode="wait">
        <motion.div
          key={done ? 'done' : step.target}
          className={`absolute inset-x-0 flex items-end justify-center gap-3 px-4 ${bottomHalf ? 'top-24' : 'bottom-8'}`}
          initial={{ opacity: 0, y: bottomHalf ? -30 : 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: bottomHalf ? -20 : 20 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22 }}
        >
          {/*
            One solid card holds Ollie, her line and the button, so the tour
            never tangles with the classroom signs behind it.
          */}
          <div
            className="pointer-events-auto flex items-center gap-3 rounded-[34px] px-4 py-3 md:gap-5 md:px-6"
            style={{ background: 'rgba(28,16,44,0.92)', border: '4px solid rgba(255,226,122,0.9)', boxShadow: '0 10px 0 rgba(0,0,0,0.35), 0 24px 50px rgba(0,0,0,0.55)', backdropFilter: 'blur(8px)' }}
          >
            {/* While the tour points at Ollie herself, there is no second Ollie here. */}
            {(done || step.target !== 'ollie') && <PrincipalOllie mood={done ? 'celebrating' : 'happy'} size={window.innerWidth < 640 ? 76 : 112} />}
            <div className="flex max-w-md flex-col items-start gap-3">
              <SpeechBubble text={done ? t('tourDone') : t(step.text)} tail="left" />
              <div className="self-end">
                <GameButton size="md" color="#ffc21a" dark="#c67c00" wiggle={done} onClick={done ? onDone : next}>
                  {done ? `${t('gotIt')} ➜` : last ? t('gotIt') : `${t('next')} ➜`}
                </GameButton>
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Skipping is always allowed — a child who wants to play should play. */}
      {!done && (
        <button
          onClick={() => {
            sfx.tap()
            onDone()
          }}
          className="absolute right-4 top-4 rounded-full px-5 py-2 text-base font-extrabold text-white md:text-lg"
          style={{ background: 'rgba(43,26,14,0.7)', border: '3px solid rgba(255,255,255,0.85)', backdropFilter: 'blur(6px)' }}
        >
          {t('skipIntro')} ⏭
        </button>
      )}
    </div>
  )
}
