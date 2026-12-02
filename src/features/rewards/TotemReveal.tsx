import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { PrincipalOllie } from '../../components/Character'
import { GameButton } from '../../components/GameButton'
import { SparkIcon, ZingIcon } from '../../components/Icons'
import { AWARD, BITS } from '../../data/rewards'
import { celebrationRain, burstConfetti } from '../../lib/fx'
import { useReducedMotion } from '../../lib/a11y'
import { sfx } from '../../lib/sound'
import { useStore } from '../../state/store'
import { TOTEM_H, TOTEM_W, TotemArt } from './TotemArt'

type Phase = 'gather' | 'assembling' | 'whole'

/**
 * The six-Bit payoff: every piece the child collected flies in from its own
 * corner of the screen and locks into place, and the Totem comes alive.
 *
 * Shown once, when the sixth Bit lands (or on the next visit if the app was
 * closed in between). Dismissing it is what actually awards the Totem, so the
 * moment can never be missed.
 */
export function TotemReveal() {
  const { t, name, dispatch } = useStore()
  const reduced = useReducedMotion()
  const [phase, setPhase] = useState<Phase>(reduced ? 'whole' : 'gather')
  const [landed, setLanded] = useState(0)

  const artW = Math.min(420, Math.max(270, Math.round(window.innerWidth * 0.72)))
  const pieceW = artW / 3
  const pieceH = (artW / TOTEM_W) * TOTEM_H / 2

  // Pieces fly in one after another, then the whole picture lights up.
  useEffect(() => {
    if (reduced) return
    const timers: number[] = []
    timers.push(window.setTimeout(() => setPhase('assembling'), 700))
    BITS.forEach((_, i) => {
      timers.push(
        window.setTimeout(() => {
          sfx.pop()
          setLanded(i + 1)
        }, 1000 + i * 420),
      )
    })
    timers.push(
      window.setTimeout(() => {
        setPhase('whole')
        sfx.fanfare()
        burstConfetti({ x: 0.5, y: 0.45 }, 1.5)
        celebrationRain()
      }, 1000 + BITS.length * 420 + 400),
    )
    return () => timers.forEach(window.clearTimeout)
  }, [reduced])

  return (
    <motion.div className="fixed inset-0 z-[110] grid place-items-center overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 42%, #4a2d7a 0%, #241544 55%, #0d0718 100%)' }} />
      <div
        className="absolute left-1/2 top-[42%] h-[220vmax] w-[220vmax] -translate-x-1/2 -translate-y-1/2 animate-spin-slow opacity-45"
        style={{
          background: 'repeating-conic-gradient(from 0deg, rgba(255,213,79,0.5) 0deg 7deg, transparent 7deg 20deg)',
          maskImage: 'radial-gradient(circle, black 0%, transparent 42%)',
          WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 42%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center gap-5 px-4">
        <motion.div
          className="text-storybook text-center text-3xl font-extrabold uppercase tracking-wide md:text-5xl"
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 160, damping: 14 }}
        >
          {phase === 'whole' ? t('totemComplete') : phase === 'assembling' ? t('totemBuilding') : t('totemReady')}
        </motion.div>

        {/* The assembly board. Each piece is one sixth of the same drawing. */}
        <motion.div
          className="relative"
          style={{ width: artW, height: pieceH * 2 }}
          animate={phase === 'whole' ? { scale: [1, 1.05, 1] } : { scale: 1 }}
          transition={{ duration: 2.4, repeat: phase === 'whole' ? Infinity : 0 }}
        >
          {/* A glow behind the finished Totem. */}
          {phase === 'whole' && (
            <motion.div
              className="absolute -inset-10 rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(255,226,122,0.55) 0%, rgba(255,226,122,0) 70%)' }}
              animate={{ scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }}
              transition={{ duration: 3, repeat: Infinity }}
            />
          )}

          {BITS.map((bit, i) => {
            const inPlace = reduced || i < landed
            return (
              <motion.div
                key={bit.id}
                className="absolute overflow-hidden"
                style={{
                  width: pieceW,
                  height: pieceH,
                  left: bit.slot.col * pieceW,
                  top: bit.slot.row * pieceH,
                  borderRadius: phase === 'whole' ? 4 : 10,
                  border: `3px solid ${phase === 'whole' ? 'rgba(255,255,255,0.25)' : bit.color}`,
                  boxShadow: inPlace && phase !== 'whole' ? `0 0 22px 6px ${bit.color}99` : 'none',
                }}
                initial={{ x: bit.enter.x, y: bit.enter.y, scale: 0.4, rotate: (i % 2 ? 1 : -1) * 35, opacity: 0 }}
                animate={
                  inPlace
                    ? { x: 0, y: 0, scale: 1, rotate: 0, opacity: 1 }
                    : { x: bit.enter.x, y: bit.enter.y, scale: 0.6, rotate: (i % 2 ? 1 : -1) * 25, opacity: 0.85 }
                }
                transition={{ type: 'spring', stiffness: 130, damping: 15 }}
              >
                <div style={{ position: 'absolute', left: -bit.slot.col * pieceW, top: -bit.slot.row * pieceH }}>
                  <TotemArt width={artW} />
                </div>
              </motion.div>
            )
          })}
        </motion.div>

        {/* Counter while the pieces are still arriving. */}
        {phase !== 'whole' && (
          <div className="rounded-full bg-white/90 px-5 py-1 text-xl font-extrabold text-bark-800">
            {reduced ? BITS.length : landed}/{BITS.length} {t('bits')}
          </div>
        )}

        {phase === 'whole' && (
          <motion.div className="flex flex-col items-center gap-4" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <div className="text-storybook text-center text-2xl font-extrabold md:text-3xl">{t('wellDone', { name })}</div>
            <div className="flex gap-3">
              <div className="flex items-center gap-2 rounded-3xl bg-white px-4 py-1.5" style={{ border: '4px solid #ffc21a', boxShadow: '0 5px 0 #c67c00' }}>
                <SparkIcon size={34} />
                <span className="text-2xl font-extrabold text-bark-800">+{AWARD.totem.sparks}</span>
              </div>
              <div className="flex items-center gap-2 rounded-3xl bg-white px-4 py-1.5" style={{ border: '4px solid #3cc8f0', boxShadow: '0 5px 0 #0f5b9e' }}>
                <ZingIcon size={32} />
                <span className="text-2xl font-extrabold text-bark-800">+{AWARD.totem.zings}</span>
              </div>
            </div>
            <GameButton size="xl" color="#ffc21a" dark="#c67c00" wiggle onClick={() => dispatch({ type: 'totemBuilt' })}>
              {t('continue')} ➜
            </GameButton>
          </motion.div>
        )}
      </div>

      <div className="absolute bottom-3 left-3 hidden md:block">
        <PrincipalOllie mood="celebrating" size={160} />
      </div>
    </motion.div>
  )
}
