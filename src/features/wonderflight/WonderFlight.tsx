import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Clouds, Fireflies, Twinkles } from '../../components/Ambient'
import { PrincipalOllie, SpeechBubble, type Mood } from '../../components/Character'
import { GameButton, RoundButton } from '../../components/GameButton'
import { BackIcon, SparkIcon, WonderIcon, ZingIcon } from '../../components/Icons'
import { ProgressBar } from '../../components/ProgressBar'
import { AWARD, WONDER_MAX_SECONDS, WONDER_MIN_SECONDS } from '../../data/rewards'
import { burstConfetti, celebrationRain } from '../../lib/fx'
import { sfx } from '../../lib/sound'
import { useStore } from '../../state/store'
import { loc, questForDay } from './quests'
import { today } from '../../lib/persist'

type Phase = 'brief' | 'asking' | 'done'

function mmss(total: number) {
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

/**
 * The grown-ups panel. The only setting here is how long one flight lasts —
 * there is nothing to buy and nothing to unlock.
 */
function GrownUps({ onClose }: { onClose: () => void }) {
  const { t, questSeconds, dispatch } = useStore()
  const mins = Math.round(questSeconds / 60)
  return (
    <motion.div
      className="absolute inset-0 z-30 grid place-items-center bg-black/55 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="parchment w-[min(440px,92vw)] rounded-[32px] p-6"
        initial={{ scale: 0.85, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-2xl font-extrabold text-bark-800">{t('wonderGrownUps')}</h3>
        <p className="mt-1 text-base font-bold text-bark-600">{t('wonderNote')}</p>

        <label className="mt-5 block text-lg font-extrabold text-bark-800" htmlFor="wf-mins">
          {t('wonderTimeLimit')}: {mins} {t('minutes')}
        </label>
        <input
          id="wf-mins"
          type="range"
          min={WONDER_MIN_SECONDS / 60}
          max={WONDER_MAX_SECONDS / 60}
          step={1}
          value={mins}
          onChange={(e) => dispatch({ type: 'questSeconds', seconds: Number(e.target.value) * 60 })}
          className="mt-2 h-3 w-full cursor-pointer appearance-none rounded-full bg-bark-300 accent-leaf-500"
        />
        <div className="flex justify-between text-sm font-bold text-bark-500">
          <span>
            {WONDER_MIN_SECONDS / 60} {t('minutes')}
          </span>
          <span>
            {WONDER_MAX_SECONDS / 60} {t('minutes')}
          </span>
        </div>

        <div className="mt-6 flex justify-end">
          <GameButton size="md" onClick={onClose}>
            {t('continue')}
          </GameButton>
        </div>
      </motion.div>
    </motion.div>
  )
}

/**
 * Ollie's Wonder Flight: one short, curated discovery activity a day.
 *
 * Kept entirely apart from the academic path — nothing here is required and
 * nothing here unlocks a lesson. A gentle countdown (five minutes by default,
 * adjustable by a grown-up) ends the flight kindly rather than cutting it off,
 * and completion is remembered locally so tomorrow brings a new wonder.
 */
export function WonderFlight() {
  const { t, lang, name, dispatch, questSeconds, questDoneToday } = useStore()
  const day = today()
  const quest = useMemo(() => questForDay(day), [day])
  const [phase, setPhase] = useState<Phase>('brief')
  const [qi, setQi] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [wrong, setWrong] = useState<number[]>([])
  const [left, setLeft] = useState(questSeconds)
  const [timeUp, setTimeUp] = useState(false)
  const [settings, setSettings] = useState(false)
  const [mood, setMood] = useState<Mood>('happy')
  const [line, setLine] = useState('')
  const rewarded = useRef(false)

  const q = quest.questions[qi]
  const total = quest.questions.length

  // The countdown runs only while the child is actually on the activity.
  useEffect(() => {
    if (phase !== 'asking' || timeUp) return
    const id = window.setInterval(() => {
      setLeft((v) => {
        if (v <= 1) {
          window.clearInterval(id)
          setTimeUp(true)
          return 0
        }
        return v - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [phase, timeUp])

  /** Hand out the reward once, whether the flight was finished or simply flown. */
  function reward(finishedAll: boolean) {
    if (rewarded.current) return
    rewarded.current = true
    setPhase('done')
    if (!questDoneToday) dispatch({ type: 'wonderComplete' })
    sfx.fanfare()
    burstConfetti({ x: 0.5, y: 0.45 }, 1.2)
    if (finishedAll) celebrationRain()
    setMood('celebrating')
    setLine(finishedAll ? t('wonderDone') : t('wonderTimeUp'))
  }

  // Out of time: wrap up warmly and still thank them for flying.
  useEffect(() => {
    if (timeUp && phase === 'asking') reward(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeUp])

  function answer(i: number) {
    if (picked !== null) return
    if (i === q.answer) {
      sfx.correct()
      setPicked(i)
      setMood('excited')
      setLine(loc(lang, q.why))
      window.setTimeout(() => {
        if (qi < total - 1) {
          setQi((n) => n + 1)
          setPicked(null)
          setWrong([])
          setMood('happy')
        } else {
          reward(true)
        }
      }, 2200)
    } else {
      // Wrong taps cost nothing at all out here.
      sfx.gentle()
      setWrong((w) => [...w, i])
      setMood('encouraging')
      setLine(t('notYet'))
    }
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* A night-flight sky, visibly a different place from the classrooms. */}
      <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, #16215c 0%, #2b1a5e 45%, ${quest.dark} 100%)` }} />
      <Twinkles count={30} />
      <Clouds count={3} opacity={0.25} />
      <Fireflies count={16} seed={77} color="#cfe6ff" />

      {/* Top bar: back, title, timer, grown-ups */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-3 md:p-5">
        <RoundButton label={t('back')} onClick={() => dispatch({ type: 'go', screen: 'world' })}>
          <BackIcon size={30} />
        </RoundButton>

        <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <div className="flex items-center gap-2 rounded-full px-4 py-1" style={{ background: 'rgba(43,26,14,0.55)', border: '3px solid #fff', backdropFilter: 'blur(6px)' }}>
            <WonderIcon size={28} />
            <span className="truncate text-lg font-extrabold text-white md:text-2xl">{t('wonderFlight')}</span>
          </div>
          {phase === 'asking' && (
            <div className="flex w-[min(320px,80vw)] items-center gap-2">
              <ProgressBar value={(left / questSeconds) * 100} height={18} showLabel={false} color="#9fdcff" dark="#1c8fd6" className="flex-1" />
              <span className="rounded-full bg-white/90 px-2 text-base font-extrabold text-bark-800" aria-label={t('wonderTimeLeft')}>
                ⏳ {mmss(left)}
              </span>
            </div>
          )}
        </div>

        <button
          onClick={() => setSettings(true)}
          className="rounded-full px-3 py-2 text-sm font-extrabold text-white"
          style={{ background: 'rgba(43,26,14,0.55)', border: '3px solid rgba(255,255,255,0.8)' }}
        >
          ⚙️ <span className="hidden sm:inline">{t('wonderGrownUps')}</span>
        </button>
      </div>

      <div className="no-scrollbar absolute inset-0 overflow-y-auto px-3 pb-36 pt-28 md:pt-32">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-5">
          {/* ---- The brief: today's wonder ---- */}
          {phase === 'brief' && (
            <motion.div
              className="parchment flex w-full flex-col items-center gap-3 rounded-[36px] px-5 py-6 text-center md:px-8"
              initial={{ scale: 0.85, y: 40, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 180, damping: 18 }}
            >
              <span className="rounded-full px-4 py-0.5 text-base font-extrabold text-white" style={{ background: quest.color }}>
                {t(quest.topic)} · {t('wonderToday')}
              </span>
              <motion.span className="text-[84px] leading-none md:text-[108px]" animate={{ y: [0, -12, 0], rotate: [0, -5, 5, 0] }} transition={{ duration: 3.2, repeat: Infinity }} aria-hidden>
                {quest.emoji}
              </motion.span>
              <h2 className="text-3xl font-extrabold text-bark-800 md:text-4xl">{loc(lang, quest.title)}</h2>
              <p className="max-w-lg text-xl font-bold text-bark-600 md:text-2xl">{loc(lang, quest.wonder)}</p>

              {questDoneToday ? (
                <>
                  <div className="rounded-3xl bg-white/80 px-5 py-2 text-lg font-extrabold text-leaf-700">✅ {t('wonderAlreadyDone')}</div>
                  {/* Reading today's wonder again is always allowed — it just does not pay twice. */}
                  <GameButton
                    size="md"
                    color={quest.color}
                    dark={quest.dark}
                    onClick={() => {
                      setPhase('asking')
                    }}
                  >
                    {t('wonderStart')}
                  </GameButton>
                </>
              ) : (
                <GameButton
                  size="lg"
                  color={quest.color}
                  dark={quest.dark}
                  wiggle
                  onClick={() => {
                    sfx.whoosh()
                    setLeft(questSeconds)
                    setPhase('asking')
                  }}
                >
                  🪽 {t('wonderStart')}
                </GameButton>
              )}
            </motion.div>
          )}

          {/* ---- The activity: two or three short taps ---- */}
          {phase === 'asking' && !timeUp && (
            <AnimatePresence mode="wait">
              <motion.div
                key={qi}
                className="flex w-full flex-col items-center gap-5"
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -100, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 220, damping: 24 }}
              >
                <span className="rounded-full bg-white/90 px-3 text-base font-extrabold text-bark-800">
                  {qi + 1}/{total}
                </span>
                <h2 className="text-storybook text-center text-3xl font-extrabold md:text-4xl">{loc(lang, q.ask)}</h2>
                <div className="flex flex-wrap justify-center gap-3 md:gap-5">
                  {q.options.map((o, i) => {
                    const isWrong = wrong.includes(i)
                    const isRight = picked === i
                    return (
                      <motion.button
                        key={i}
                        disabled={picked !== null || isWrong}
                        onClick={() => answer(i)}
                        initial={{ scale: 0, rotate: -10 }}
                        animate={isWrong ? { scale: 0.95, rotate: 0, x: [0, -10, 10, 0] } : isRight ? { scale: 1.1, y: -8, rotate: 0 } : { scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 240, damping: 18, delay: picked === null ? i * 0.07 : 0 }}
                        whileHover={picked === null && !isWrong ? { y: -6, scale: 1.05 } : undefined}
                        whileTap={picked === null && !isWrong ? { scale: 0.93 } : undefined}
                        className="flex h-36 w-36 flex-col items-center justify-center gap-1 rounded-[30px] px-2 md:h-40 md:w-40"
                        style={{
                          background: isRight ? 'linear-gradient(180deg,#eaffdc,#c9f0a8)' : '#fffaf0',
                          border: `6px solid ${isRight ? '#58b947' : '#fff'}`,
                          boxShadow: isRight ? '0 8px 0 #2f7a2c, 0 0 36px 10px rgba(127,211,95,0.7)' : '0 8px 0 #d9b48a',
                          opacity: isWrong ? 0.45 : 1,
                          filter: isWrong ? 'grayscale(0.7)' : 'none',
                        }}
                      >
                        <span className="text-5xl leading-none" aria-hidden>
                          {o.emoji}
                        </span>
                        <span className="text-center text-lg font-extrabold leading-tight text-bark-800">{loc(lang, o.label)}</span>
                      </motion.button>
                    )
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
          )}

          {/* ---- Done: thank them, show what they earned ---- */}
          {phase === 'done' && (
            <motion.div
              className="parchment flex w-full flex-col items-center gap-4 rounded-[36px] px-5 py-7 text-center"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 170, damping: 16 }}
            >
              <motion.span className="text-[96px] leading-none" animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.12, 1] }} transition={{ duration: 1.6, repeat: Infinity }} aria-hidden>
                {quest.emoji}
              </motion.span>
              <h2 className="text-3xl font-extrabold text-bark-800 md:text-4xl">{timeUp ? t('wonderTimeUp') : t('wonderDone')}</h2>
              <p className="max-w-lg text-lg font-bold text-bark-600">{loc(lang, quest.wonder)}</p>
              {!questDoneToday || rewarded.current ? (
                <div className="flex gap-4">
                  <div className="flex items-center gap-2 rounded-3xl bg-white px-4 py-2" style={{ border: '4px solid #ffc21a', boxShadow: '0 5px 0 #c67c00' }}>
                    <SparkIcon size={38} />
                    <span className="text-2xl font-extrabold text-bark-800">+{AWARD.wonderFlight.sparks}</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-3xl bg-white px-4 py-2" style={{ border: '4px solid #3cc8f0', boxShadow: '0 5px 0 #0f5b9e' }}>
                    <ZingIcon size={36} />
                    <span className="text-2xl font-extrabold text-bark-800">+{AWARD.wonderFlight.zings}</span>
                  </div>
                </div>
              ) : null}
              <p className="text-base font-bold text-bark-500">{t('wonderNote')}</p>
              <GameButton size="lg" color={quest.color} dark={quest.dark} wiggle onClick={() => dispatch({ type: 'go', screen: 'world' })}>
                {t('continue')} ➜
              </GameButton>
            </motion.div>
          )}
        </div>
      </div>

      {/* Ollie flies alongside the whole way. */}
      <motion.div className="absolute bottom-3 left-3 z-20 flex items-end gap-3 md:bottom-5 md:left-6" initial={{ x: -280 }} animate={{ x: 0 }} transition={{ delay: 0.3, type: 'spring', stiffness: 120 }}>
        <PrincipalOllie mood={mood} size={104} />
        <div className="mb-7 max-w-[14rem] md:max-w-xs">
          <SpeechBubble key={line || 'hello'} text={line || t('wonderToday') + `, ${name || '🦉'}!`} tail="left" />
        </div>
      </motion.div>

      <AnimatePresence>{settings && <GrownUps onClose={() => setSettings(false)} />}</AnimatePresence>
    </div>
  )
}
