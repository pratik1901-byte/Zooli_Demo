import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useRef, useState, type ReactNode } from 'react'
import type { Mood } from '../../components/Character'
import { GameButton } from '../../components/GameButton'
import { CheckIcon, SparkIcon } from '../../components/Icons'
import { AWARD } from '../../data/rewards'
import { burstConfetti, fx, pointOf } from '../../lib/fx'
import { sfx } from '../../lib/sound'
import { useStore } from '../../state/store'
import { STAGE_EMOJI, STAGE_LABEL, STAGES, type LessonResult, type SampleLessonMeta, type Stage } from './lessonTypes'

/** What each stage of a lesson is handed. */
export type StageApi = {
  /** Move on to the next stage. */
  next: () => void
  /** Make the teacher say something. */
  react: (mood: Mood, text: string) => void
  /** Count a wrong tap. Nothing is punished — it only decides whether the Bit is earned. */
  slip: () => void
  /** Report quiz results so the Bit threshold can be checked. */
  reportQuiz: (firstTry: number, total: number) => void
}

/** The dotted row of six steps across the top of every sample lesson. */
function StageTrail({ current, meta }: { current: Stage; meta: SampleLessonMeta }) {
  const { t } = useStore()
  const at = STAGES.indexOf(current)
  return (
    <div className="flex w-full max-w-2xl items-center justify-center gap-1 px-1 sm:gap-2">
      {STAGES.map((s, i) => {
        const state = i < at ? 'done' : i === at ? 'now' : 'next'
        return (
          <div key={s} className="flex min-w-0 flex-1 flex-col items-center">
            <motion.div
              className="grid h-9 w-9 place-items-center rounded-full text-base sm:h-11 sm:w-11 sm:text-lg"
              animate={state === 'now' ? { scale: [1, 1.12, 1] } : { scale: 1 }}
              transition={{ duration: 1.6, repeat: state === 'now' ? Infinity : 0 }}
              style={{
                background: state === 'next' ? 'rgba(255,255,255,0.35)' : state === 'done' ? '#58b947' : meta.accent,
                border: '3px solid #fff',
                boxShadow: state === 'next' ? 'none' : `0 4px 0 ${state === 'done' ? '#2f7a2c' : meta.accentDark}`,
                opacity: state === 'next' ? 0.75 : 1,
              }}
            >
              {state === 'done' ? <CheckIcon size={18} /> : <span aria-hidden>{STAGE_EMOJI[s]}</span>}
            </motion.div>
            <span className={`mt-0.5 hidden truncate text-xs font-extrabold sm:block ${state === 'next' ? 'text-white/70' : 'text-white'}`} style={{ textShadow: '0 2px 0 rgba(61,38,20,0.8)' }}>
              {t(STAGE_LABEL[s])}
            </span>
          </div>
        )
      })}
    </div>
  )
}

/** The welcome card: what we are about to learn, in three pictures. */
function IntroCard({ meta, onStart }: { meta: SampleLessonMeta; onStart: () => void }) {
  const { t } = useStore()
  return (
    <motion.div
      className="parchment flex flex-col items-center gap-4 rounded-[36px] px-6 py-6 text-center md:px-10"
      initial={{ scale: 0.8, opacity: 0, y: 30 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 180, damping: 18 }}
    >
      <h2 className="text-4xl font-extrabold text-bark-800 md:text-5xl">{t(meta.title)}</h2>
      <p className="max-w-md text-xl font-bold text-bark-600 md:text-2xl">{t(meta.intro)}</p>
      <div className="flex flex-wrap justify-center gap-3">
        {meta.objectives.map((o, i) => (
          <motion.div
            key={o.label}
            className="flex w-28 flex-col items-center rounded-3xl bg-white px-2 py-3"
            style={{ border: `4px solid ${meta.accent}`, boxShadow: `0 5px 0 ${meta.accentDark}` }}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 + i * 0.12, type: 'spring', stiffness: 220 }}
          >
            <motion.span className="text-5xl" animate={{ y: [0, -6, 0] }} transition={{ duration: 2.2, repeat: Infinity, delay: i * 0.3 }} aria-hidden>
              {o.emoji}
            </motion.span>
            <span className="mt-1 text-sm font-extrabold leading-tight text-bark-700">{t(o.label)}</span>
          </motion.div>
        ))}
      </div>
      <GameButton size="lg" color={meta.accent} dark={meta.accentDark} wiggle onClick={onStart}>
        {t('tapToStart')}
      </GameButton>
    </motion.div>
  )
}

/**
 * The frame every sample lesson runs inside: the six-step trail, the stage
 * transitions, the little Spark paid out for each finished step, and the
 * hand-off to the reward sequence at the end.
 *
 * Each lesson supplies the four middle stages as render functions, so the
 * teaching content lives in the lesson file and the choreography lives here.
 */
export function LessonShell({
  meta,
  onReact,
  onComplete,
  stages,
}: {
  meta: SampleLessonMeta
  onReact: (mood: Mood, text: string) => void
  onComplete: (result: LessonResult) => void
  stages: Record<'learn' | 'interact' | 'practice' | 'quiz', (api: StageApi) => ReactNode>
}) {
  const { t, dispatch } = useStore()
  const [stage, setStage] = useState<Stage>('intro')
  const slips = useRef(0)
  const quiz = useRef({ firstTry: 0, total: 0 })
  const wrap = useRef<HTMLDivElement>(null)
  const finished = useRef(false)

  const react = useCallback((m: Mood, text: string) => onReact(m, text), [onReact])

  /**
   * Step forward one stage.
   *
   * The rewards and the hand-off happen here, not inside the `setStage`
   * updater: React may run an updater twice (it does in StrictMode), and a
   * child must never be paid twice for one finished step.
   */
  const stageRef = useRef<Stage>('intro')
  const next = useCallback(() => {
    const from = stageRef.current
    const i = STAGES.indexOf(from)
    const to = STAGES[Math.min(i + 1, STAGES.length - 1)]
    if (to === from) return
    stageRef.current = to

    // Every finished step is worth a Spark, so progress is felt all the way through.
    if (from !== 'intro') {
      sfx.pop()
      void fx
        .fly('spark', pointOf(wrap.current), 2)
        .then(() => dispatch({ type: 'earn', sparks: AWARD.stage.sparks, zings: AWARD.stage.zings }))
    }
    if (to === 'reward' && !finished.current) {
      finished.current = true
      burstConfetti({ x: 0.5, y: 0.5 }, 1.1)
      onComplete({ perfect: slips.current === 0, quizFirstTry: quiz.current.firstTry, quizTotal: quiz.current.total })
    }
    setStage(to)
  }, [dispatch, onComplete])

  const api: StageApi = {
    next,
    react,
    slip: () => {
      slips.current += 1
    },
    reportQuiz: (firstTry, total) => {
      quiz.current = { firstTry, total }
    },
  }

  return (
    <div ref={wrap} className="flex w-full flex-col items-center gap-4">
      <StageTrail current={stage} meta={meta} />

      <AnimatePresence mode="wait">
        <motion.div
          key={stage}
          className="flex w-full flex-col items-center"
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -30, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        >
          {stage === 'intro' && (
            <IntroCard
              meta={meta}
              onStart={() => {
                sfx.sparkle()
                react('happy', t(meta.intro))
                next()
              }}
            />
          )}
          {stage === 'learn' && stages.learn(api)}
          {stage === 'interact' && stages.interact(api)}
          {stage === 'practice' && stages.practice(api)}
          {stage === 'quiz' && stages.quiz(api)}
          {stage === 'reward' && (
            <div className="flex flex-col items-center gap-3">
              <motion.div animate={{ scale: [1, 1.2, 1], rotate: [0, -8, 8, 0] }} transition={{ duration: 1.4, repeat: Infinity }}>
                <SparkIcon size={120} />
              </motion.div>
              <div className="text-storybook text-3xl font-extrabold md:text-4xl">{t('youDidIt')}</div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
