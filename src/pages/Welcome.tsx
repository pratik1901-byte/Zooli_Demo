import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { Fireflies, LightRays, Twinkles } from '../components/Ambient'
import { PrincipalOllie, SpeechBubble, type Mood } from '../components/Character'
import { CinematicOpening, LOGO } from '../components/CinematicOpening'
import { GameButton } from '../components/GameButton'
import { LanguageSelector } from '../components/LanguageSelector'
import { OllieArrival } from '../features/intro/OllieArrival'
import { burstConfetti, sceneFx } from '../lib/fx'
import { music } from '../lib/music'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'
import { GradeSelect, NameStep } from './ProfileSetup'

type Phase = 'gate' | 'opening' | 'greet' | 'greet2' | 'greet3' | 'greet4' | 'name' | 'grade' | 'holdTight' | 'leaving'

/** Small header logo. */
export function ZooliLogo() {
  return (
    <div className="flex items-end justify-center" aria-label="Zooli">
      {LOGO.map((l, i) => (
        <motion.span
          key={i}
          initial={{ y: -80, opacity: 0, scale: 0.4 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 + i * 0.08, type: 'spring', stiffness: 220, damping: 11 }}
          className="relative font-extrabold leading-none"
          style={{
            fontSize: 'clamp(44px, 7vw, 72px)',
            color: l.c,
            WebkitTextStroke: '3px #fff',
            paintOrder: 'stroke fill',
            textShadow: `0 5px 0 ${l.d}, 0 8px 12px rgba(0,0,0,0.45)`,
            marginLeft: i ? -2 : 0,
          }}
        >
          {l.ch}
        </motion.span>
      ))}
    </div>
  )
}

/** "Tap to enter" — browsers need one tap before music and voice may play. */
function Gate({ onEnter }: { onEnter: () => void }) {
  const { t } = useStore()
  return (
    <motion.div className="absolute inset-0 z-10 grid place-items-center" exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
      <motion.button
        onClick={onEnter}
        className="group relative grid place-items-center"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 14, delay: 0.3 }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
      >
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute h-44 w-44 rounded-full border-4 border-sun-400/70"
            animate={{ scale: [1, 2.1], opacity: [0.7, 0] }}
            transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.8 }}
          />
        ))}
        <span
          className="relative grid h-44 w-44 place-items-center rounded-full"
          style={{ background: 'radial-gradient(circle at 40% 35%, #fff6c8 0%, #ffd54f 35%, #c67c00 100%)', boxShadow: '0 0 80px 20px rgba(255,213,79,0.55), inset 0 -10px 0 rgba(0,0,0,0.15)' }}
        >
          <motion.span className="text-7xl" animate={{ y: [0, -8, 0], rotate: [0, -6, 6, 0] }} transition={{ duration: 2.6, repeat: Infinity }}>
            🦉
          </motion.span>
        </span>
        <span className="text-storybook absolute top-full mt-10 whitespace-nowrap text-3xl font-extrabold md:text-4xl">✨ {t('tapToEnter')} ✨</span>
      </motion.button>
    </motion.div>
  )
}

export function Welcome() {
  const { t, dispatch, name, intro } = useStore()
  const [phase, setPhase] = useState<Phase>(intro === 'done' ? 'greet' : 'gate')
  const [openingLive, setOpeningLive] = useState(false)
  const [mood, setMood] = useState<Mood>('idle')
  /** Ollie flies in once, at the start of her greeting, and lands on the perch. */
  const perch = useRef<HTMLDivElement>(null)
  const [arriving, setArriving] = useState(false)
  const [landed, setLanded] = useState(false)

  /**
   * The introduction video carries its own opening and transition, so once it
   * has played we go straight to Ollie's greeting: no tap gate, and no second
   * cinematic opening. When no video was available ('unavailable'), the
   * original gate-then-cinematic flow is used unchanged.
   */
  useEffect(() => {
    if (intro === 'done' && (phase === 'gate' || phase === 'opening')) {
      setOpeningLive(false)
      setPhase('greet')
      // The video's own ending already carried the child in; just add sparkle.
      burstConfetti({ x: 0.5, y: 0.45 }, 0.5)
      music.start()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [intro])

  // Ollie's introduction: she arrives, then speaks four short lines in turn.
  useEffect(() => {
    if (phase === 'greet' && !arriving && !landed) setArriving(true)
    if (phase === 'greet' && !landed) return
    const beat: Partial<Record<Phase, { next: Phase; mood: Mood; after: number }>> = {
      greet: { next: 'greet2', mood: 'happy', after: 3800 },
      greet2: { next: 'greet3', mood: 'encouraging', after: 4400 },
      greet3: { next: 'greet4', mood: 'excited', after: 4600 },
    }
    const b = beat[phase]
    if (b) {
      const id = setTimeout(() => {
        setPhase(b.next)
        setMood(b.mood)
      }, b.after)
      return () => clearTimeout(id)
    }
    if (phase === 'name') setMood('listening')
    if (phase === 'grade') setMood('excited')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, landed])

  const bubble =
    phase === 'greet'
      ? landed
        ? t('hello')
        : ''
      : phase === 'greet2'
        ? t('iAmOllie')
        : phase === 'greet3'
          ? t('ollieIntro3')
          : phase === 'greet4'
            ? t('ollieIntro4')
            : phase === 'name'
              ? t('askName')
              : phase === 'holdTight' || phase === 'leaving'
                ? t('holdTight')
                : phase === 'grade'
                  ? `${t('niceToMeet', { name })} ${t('askClass')}`
                  : ''

  const bright = phase !== 'gate' && phase !== 'opening'
  const ollieSize = window.innerWidth < 640 ? 110 : phase === 'grade' || phase === 'holdTight' || phase === 'leaving' ? 160 : 220

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Backdrop: the magic tree in daylight */}
      <img src="/assets/scenes/tree.webp" alt="" className="animate-kenburns absolute inset-0 h-full w-full object-cover" />
      <motion.div
        className="absolute inset-0"
        animate={{ opacity: bright ? 0.25 : 0.88 }}
        transition={{ duration: 1.2 }}
        style={{ background: 'radial-gradient(circle at 50% 45%, rgba(20,10,40,0.35) 0%, rgba(20,10,30,0.95) 75%)' }}
      />
      {bright && <LightRays origin="12% -5%" />}
      <Fireflies count={bright ? 28 : 40} />
      {!bright && <Twinkles count={24} />}

      <div className="absolute right-4 top-4 z-30 md:right-6 md:top-6">
        <LanguageSelector />
      </div>

      <AnimatePresence>
        {phase === 'gate' && (
          <Gate
            key="gate"
            onEnter={() => {
              sfx.sparkle()
              music.start()
              setOpeningLive(true)
              setPhase('opening')
            }}
          />
        )}
      </AnimatePresence>

      {openingLive && (
        <CinematicOpening
          onReveal={() => {
            setPhase('greet')
            burstConfetti({ x: 0.5, y: 0.45 }, 0.6)
          }}
          onDone={() => setOpeningLive(false)}
        />
      )}

      {/* Ollie flies in to meet the child, once, at the start of the greeting. */}
      {arriving && !landed && (
        <OllieArrival
          target={perch}
          onLanded={() => {
            setLanded(true)
            setMood('excited')
            burstConfetti({ x: 0.5, y: 0.5 }, 0.5)
            music.swell()
          }}
        />
      )}

      {/* Ollie welcomes the child */}
      <AnimatePresence>
        {bright && (
          <motion.div className="no-scrollbar absolute inset-0 z-10 flex flex-col items-center overflow-y-auto px-4 pb-6 pt-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            <ZooliLogo />

            <div className="flex w-full max-w-5xl flex-1 flex-col items-center justify-center gap-6 md:gap-8">
              <div className="flex flex-col items-center gap-4 md:flex-row md:gap-14">
                {/*
                  Ollie's perch. She is invisible here until she has flown in
                  and landed (see OllieArrival), then drops onto it with a
                  little squash and her title unrolls underneath.
                */}
                <div ref={perch} className="relative">
                  <motion.div
                    initial={false}
                    animate={landed ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 1.25, y: -24 }}
                    transition={landed ? { type: 'spring', stiffness: 260, damping: 12 } : { duration: 0 }}
                  >
                    <PrincipalOllie mood={mood} size={ollieSize} showName />
                  </motion.div>
                  <AnimatePresence>
                    {landed && (
                      <motion.div
                        className="pointer-events-none absolute inset-x-0 flex justify-center"
                        style={{ bottom: -(ollieSize * 0.1 + 34) }}
                        initial={{ opacity: 0, y: -10, scaleX: 0.4 }}
                        animate={{ opacity: 1, y: 0, scaleX: 1 }}
                        transition={{ delay: 0.45, type: 'spring', stiffness: 200, damping: 16 }}
                      >
                        <span
                          className="shine-sweep whitespace-nowrap rounded-full px-4 py-0.5 text-base font-extrabold text-bark-800 md:text-lg"
                          style={{ background: 'linear-gradient(180deg,#ffe27a,#ffc21a)', border: '3px solid #fff', boxShadow: '0 4px 0 #c67c00' }}
                        >
                          ✨ {t('ollieTitle')} ✨
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div className="min-h-[90px] max-w-xl">
                  <AnimatePresence mode="wait">{bubble && <SpeechBubble key={bubble} text={bubble} tail="left" big />}</AnimatePresence>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {phase === 'greet4' && (
                  <motion.div key="go" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ delay: 0.8 }}>
                    <GameButton size="xl" wiggle onClick={() => setPhase('name')}>
                      {t('letsGo')} ➜
                    </GameButton>
                  </motion.div>
                )}
                {phase === 'name' && (
                  <NameStep
                    key="name"
                    onTyping={(typing) => setMood(typing ? 'listening' : 'thinking')}
                    onDone={() => {
                      sfx.sparkle()
                      setPhase('grade')
                    }}
                  />
                )}
                {(phase === 'grade' || phase === 'holdTight' || phase === 'leaving') && (
                  <GradeSelect
                    key="grade"
                    onPick={(g) => {
                      setMood('celebrating')
                      dispatch({ type: 'grade', grade: g })
                      burstConfetti({ x: 0.5, y: 0.7 }, 1)
                      // Ollie warns the child first, then the storm comes for them.
                      setPhase('holdTight')
                      setTimeout(() => {
                        setMood('excited')
                        setPhase('leaving')
                        sceneFx.teleport(() => dispatch({ type: 'go', screen: 'world' }))
                      }, 2600)
                    }}
                  />
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
