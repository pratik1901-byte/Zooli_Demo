import { AnimatePresence, motion } from 'framer-motion'
import { useRef, useState } from 'react'
import { BADGES, BIT_BY_ID } from '../data/rewards'
import { burstConfetti, celebrationRain, fx, pointOf, starBurst } from '../lib/fx'
import { music } from '../lib/music'
import { gsap, useGSAP } from '../lib/gsap'
import { ollieFlight } from '../features/ollie/ollieFlight'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'
import { PrincipalOllie } from './Character'
import { GameButton } from './GameButton'
import { BadgeIcon, BitIcon, SparkIcon, ZingIcon } from './Icons'
import { RollingNumber } from './RewardSystem'

type Phase = 'banner' | 'sparks' | 'loot' | 'badge' | 'bit' | 'done'

export function RewardSequence() {
  const { reward, dispatch, t, name } = useStore()
  const [phase, setPhase] = useState<Phase>('banner')
  const [litSparks, setLitSparks] = useState(0)
  const [collected, setCollected] = useState(false)
  const zingRef = useRef<HTMLDivElement>(null)
  const sparkRef = useRef<HTMLDivElement>(null)
  const bitRef = useRef<HTMLDivElement>(null)

  const root = useRef<HTMLDivElement>(null)

  // The whole celebration is choreographed as one GSAP timeline.
  useGSAP(
    () => {
      if (!reward) return
      setPhase('banner')
      setLitSparks(0)
      setCollected(false)
      const total = reward.perfect ? 5 : 4
      const stars = gsap.utils.toArray<HTMLElement>('.rw-star')
      gsap.set(stars, { scale: 0, rotation: -140 })
      const tl = gsap.timeline()
      tl.call(() => {
        // The victory song carries the whole celebration; the score ducks
        // under it by itself and comes back when it has rung out.
        music.victory()
        sfx.fanfare()
        burstConfetti({ x: 0.5, y: 0.35 }, 1.2)
        celebrationRain()
      })
        .from('.rw-banner', { y: -320, scale: 0.4, rotation: -10, duration: 1, ease: 'elastic.out(1, 0.55)' }, 0)
        .from('.rw-congrats', { y: 40, opacity: 0, scale: 0.7, duration: 0.7, ease: 'back.out(2)' }, 0.55)
        // Fireworks from the corners while the stars are counted up.
        .call(() => burstConfetti({ x: 0.14, y: 0.5 }, 0.8), [], 1.1)
        .call(() => burstConfetti({ x: 0.86, y: 0.5 }, 0.8), [], 1.5)
        .call(() => setPhase('sparks'), [], 0.7)
      stars.forEach((el, i) => {
        const lit = i < total
        tl.to(
          el,
          {
            scale: lit ? 1 : 0.85,
            rotation: 0,
            duration: lit ? 0.7 : 0.4,
            ease: lit ? 'elastic.out(1.1, 0.4)' : 'back.out(2)',
            onStart: () => {
              if (!lit) return
              setLitSparks(i + 1)
              sfx.pop()
              starBurst({ x: 0.5 + (i - 2) * 0.09, y: 0.36 })
            },
          },
          0.9 + i * 0.26,
        )
      })
      tl.call(() => setPhase('loot'), [], 2.3)
      if (reward.badge) {
        tl.call(
          () => {
            setPhase('badge')
            sfx.fanfare()
            celebrationRain()
          },
          [],
          3.4,
        )
          // Shockwave rings + a little camera shake as the badge lands.
          .fromTo('.rw-shock', { scale: 0, opacity: 0.9 }, { scale: 7, opacity: 0, duration: 1.3, stagger: 0.18, ease: 'power2.out' }, 4.3)
          .to('.rw-content', { keyframes: { x: [0, -12, 11, -8, 6, -3, 0], y: [0, 6, -5, 4, -2, 0] }, duration: 0.55, ease: 'none' }, 4.3)
      } else {
        tl.call(() => setPhase('done'), [], 3.0)
      }
      // A Bit, when the lesson earned one, lands last — it is the rarest thing here.
      if (reward.bit) {
        tl.call(
          () => {
            setPhase('bit')
            sfx.fanfare()
            celebrationRain()
          },
          [],
          reward.badge ? 6.2 : 4.4,
        )
      }
    },
    { scope: root, dependencies: [reward] },
  )

  if (!reward) return null
  const badge = reward.badge ? BADGES[reward.badge] : null
  const bit = reward.bit ? BIT_BY_ID[reward.bit] : null
  const showButton = phase === 'done' || phase === 'badge' || phase === 'bit'

  async function collect() {
    if (!reward || collected) return
    setCollected(true)
    await Promise.all([fx.fly('zing', pointOf(zingRef.current), 8), fx.fly('spark', pointOf(sparkRef.current), 6)])
    dispatch({ type: 'earn', sparks: reward.sparks, zings: reward.zings })
    // Ollie flies the Bit over to the collection herself. The store refuses a
    // duplicate, so replaying a lesson can never hand the same Bit out twice.
    if (reward.bit) {
      await ollieFlight.carryBit(reward.bit, pointOf(bitRef.current))
      dispatch({ type: 'collectBit', bit: reward.bit })
    }
    setTimeout(() => dispatch({ type: 'dismissReward' }), 450)
  }

  return (
    <motion.div ref={root} className="no-scrollbar fixed inset-0 z-[85] grid place-items-center overflow-y-auto py-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      {/* Backdrop with rotating sunburst */}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 40%, #6a3fa0 0%, #2b1a3e 55%, #140b1f 100%)' }} />
      <div
        className="absolute left-1/2 top-[40%] h-[220vmax] w-[220vmax] -translate-x-1/2 -translate-y-1/2 animate-spin-slow opacity-40"
        style={{ background: 'repeating-conic-gradient(from 0deg, rgba(255,213,79,0.55) 0deg 8deg, transparent 8deg 22deg)', maskImage: 'radial-gradient(circle, black 0%, transparent 45%)', WebkitMaskImage: 'radial-gradient(circle, black 0%, transparent 45%)' }}
      />

      {[0, 1, 2].map((i) => (
        <span key={i} className="rw-shock pointer-events-none absolute left-1/2 top-[62%] h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0" style={{ border: '10px solid rgba(255,226,122,0.9)', boxShadow: '0 0 40px rgba(255,213,79,0.8)' }} />
      ))}
      <div className="rw-content relative z-10 flex w-full max-w-3xl flex-col items-center px-4">
        {/* Ribbon banner */}
        <div className="rw-banner relative">
          <div className="absolute -left-10 top-4 h-16 w-16 -skew-y-12 rounded-l-xl bg-berry-600 md:-left-14" style={{ boxShadow: 'inset -8px 0 0 rgba(0,0,0,0.2)' }} />
          <div className="absolute -right-10 top-4 h-16 w-16 skew-y-12 rounded-r-xl bg-berry-600 md:-right-14" style={{ boxShadow: 'inset 8px 0 0 rgba(0,0,0,0.2)' }} />
          <div
            className="shine-sweep relative rounded-2xl px-8 py-2 text-center text-3xl font-extrabold uppercase tracking-wide text-white md:px-14 md:text-5xl"
            style={{ background: 'linear-gradient(180deg,#ff7a8e,#e2445c)', border: '4px solid #fff', boxShadow: '0 8px 0 #8f1f33, 0 20px 40px rgba(0,0,0,0.4)', textShadow: '0 4px 0 #8f1f33' }}
          >
            {t('lessonComplete')}
          </div>
        </div>

        {/* Congratulations, by name — the child's own moment. */}
        <div className="rw-congrats mt-3 flex flex-col items-center gap-0.5 text-center">
          <div
            className="text-2xl font-extrabold text-sun-400 md:text-4xl"
            style={{ textShadow: '0 4px 0 #8a5a00, 0 0 28px rgba(255,213,79,0.85)' }}
          >
            🎉 {t('congrats', { name: name || t('explorer') })} 🎉
          </div>
          <div className="text-base font-bold text-white/90 md:text-xl">{t('victoryCheer')}</div>
        </div>

        {/* Stars */}
        <div className="mt-5 flex items-end gap-1 md:gap-3">
          {[0, 1, 2, 3, 4].map((i) => {
            const lit = i < litSparks
            const big = i === 2
            return (
              <div key={i} className="rw-star" style={{ marginBottom: big ? 14 : i === 1 || i === 3 ? 6 : 0 }}>
                <SparkIcon size={big ? 82 : 62} dim={!lit} />
              </div>
            )
          })}
        </div>

        {/* Loot */}
        <AnimatePresence>
          {(phase === 'loot' || phase === 'badge' || phase === 'done') && (
            <motion.div className="mt-5 flex gap-4 md:gap-8" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 16 }}>
              <LootChip refEl={zingRef} icon={<ZingIcon size={52} />} value={collected ? 0 : reward.zings} label={t('zings')} color="#3cc8f0" />
              <LootChip refEl={sparkRef} icon={<SparkIcon size={54} />} value={collected ? 0 : reward.sparks} label={t('sparks')} color="#ffc21a" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Badge reveal */}
        <AnimatePresence>
          {phase === 'badge' && badge && (
            <motion.div
              className="mt-5 flex flex-col items-center"
              initial={{ scale: 4, opacity: 0, rotateY: 540 }}
              animate={{ scale: 1, opacity: 1, rotateY: 0 }}
              transition={{ duration: 1.1, ease: [0.2, 0.9, 0.3, 1.2] }}
              style={{ perspective: 800 }}
            >
              <div className="text-2xl font-extrabold uppercase tracking-wider text-sun-400 md:text-3xl" style={{ textShadow: '0 3px 0 #8a5a00, 0 0 22px rgba(255,213,79,0.8)' }}>
                {t('newBadge')}
              </div>
              <div className="relative mt-3">
                <div className="absolute inset-[-40%] animate-spin-slow rounded-full" style={{ background: 'repeating-conic-gradient(rgba(255,240,150,0.8) 0 10deg, transparent 10deg 30deg)', maskImage: 'radial-gradient(circle, black 30%, transparent 70%)', WebkitMaskImage: 'radial-gradient(circle, black 30%, transparent 70%)' }} />
                <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity }} className="relative">
                  <BadgeIcon size={124} color={badge.color} />
                  <span className="absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2 text-4xl">{badge.emoji}</span>
                </motion.div>
              </div>
              <div className="mt-1 rounded-full bg-white/95 px-6 py-1 text-2xl font-extrabold text-bark-800 shadow-chunky">{t(badge.title)}</div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bit reveal */}
        <AnimatePresence>
          {phase === 'bit' && bit && (
            <motion.div
              ref={bitRef}
              className="mt-7 flex flex-col items-center"
              initial={{ scale: 3.4, opacity: 0, rotate: -90 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 140, damping: 13 }}
            >
              <div className="text-2xl font-extrabold uppercase tracking-wider text-wisteria-300 md:text-3xl" style={{ textShadow: '0 3px 0 #3a1f6b, 0 0 22px rgba(201,168,242,0.8)' }}>
                {t('newBit')}
              </div>
              <motion.div className="relative mt-2" animate={{ y: [0, -10, 0], rotate: [0, -5, 5, 0] }} transition={{ duration: 2.4, repeat: Infinity }}>
                <BitIcon size={132} color={bit.color} />
                <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl" aria-hidden>
                  {bit.emoji}
                </span>
              </motion.div>
              <div className="mt-1 rounded-full bg-white/95 px-6 py-1 text-xl font-extrabold text-bark-800 shadow-chunky md:text-2xl">{t(bit.label)}</div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showButton && (
            <motion.div className="mt-6" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: phase === 'badge' || phase === 'bit' ? 1.2 : 0.2, type: 'spring' }}>
              <GameButton size="xl" color="#ffc21a" dark="#c67c00" wiggle onClick={collect} disabled={collected}>
                {t('continue')} ➜
              </GameButton>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div className="absolute bottom-4 left-4 z-10 hidden md:block" initial={{ x: -260 }} animate={{ x: 0 }} transition={{ delay: 0.5, type: 'spring', stiffness: 120 }}>
        <PrincipalOllie mood="celebrating" size={170} />
      </motion.div>
    </motion.div>
  )
}

function LootChip({ icon, value, label, color, refEl }: { icon: React.ReactNode; value: number; label: string; color: string; refEl: React.RefObject<HTMLDivElement> }) {
  return (
    <div ref={refEl} className="flex items-center gap-3 rounded-3xl bg-white/95 py-2 pl-3 pr-6" style={{ border: `5px solid ${color}`, boxShadow: `0 7px 0 ${color}, 0 18px 30px rgba(0,0,0,0.35)` }}>
      <motion.div animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.15, 1] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 0.6 }}>
        {icon}
      </motion.div>
      <div className="leading-none">
        <div className="text-4xl font-extrabold text-bark-800 md:text-5xl">
          +<RollingNumber value={value} from={0} />
        </div>
        <div className="text-base font-bold text-bark-600">{label}</div>
      </div>
    </div>
  )
}
