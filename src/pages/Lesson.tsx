import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useState } from 'react'
import { Fireflies } from '../components/Ambient'
import { AskOllie } from '../components/AskOllie'
import { Character, SpeechBubble, type Mood } from '../components/Character'
import { answerFor } from '../lib/answers'
import { BadgeIcon, BitIcon, ChestIcon } from '../components/Icons'
import { LearnCards } from '../components/LearnCards'
import { TracingExercise } from '../components/TracingExercise'
import { PATHS, type BitId, type PathNode } from '../data/lessons'
import { AWARD, BADGES, BIT_QUIZ_THRESHOLD, bitForNode } from '../data/rewards'
import { scene, TEACHERS } from '../data/teachers'
import { LetterLanterns, NumberNest, SAMPLE_LESSONS, ShapeGarden, type LessonResult } from '../features/lessons'
import { ollieFlight } from '../features/ollie/ollieFlight'
import { burstConfetti } from '../lib/fx'
import { sfx } from '../lib/sound'
import { useStore, type RewardEvent } from '../state/store'
import { QuizRunner } from './Quiz'

function BadgeChest({ onOpen }: { onOpen: () => void }) {
  const { t, grade } = useStore()
  const [taps, setTaps] = useState(0)
  const open = taps >= 3
  const badge = BADGES[PATHS[grade].badge]
  return (
    <div className="flex flex-col items-center gap-6">
      <motion.button
        onClick={() => {
          if (open) return
          const n = taps + 1
          setTaps(n)
          if (n < 3) sfx.pop()
          else {
            sfx.fanfare()
            burstConfetti({ x: 0.5, y: 0.5 }, 1.4)
            setTimeout(onOpen, 1300)
          }
        }}
        animate={open ? { scale: [1, 1.3, 0], rotate: [0, 0, 20], opacity: [1, 1, 0] } : { rotate: [0, -6, 6, -4, 4, 0], scale: 1 + taps * 0.08 }}
        transition={open ? { duration: 1.1 } : { duration: 0.6, repeat: Infinity, repeatDelay: 0.6 }}
        className="relative"
      >
        <div className="absolute inset-[-30%] animate-spin-slow rounded-full" style={{ background: 'repeating-conic-gradient(rgba(255,240,150,0.6) 0 10deg, transparent 10deg 30deg)', maskImage: 'radial-gradient(circle, black 25%, transparent 70%)', WebkitMaskImage: 'radial-gradient(circle, black 25%, transparent 70%)' }} />
        <ChestIcon size={220} />
      </motion.button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ scale: 0, y: 60 }} animate={{ scale: 1.2, y: -120 }} transition={{ type: 'spring', stiffness: 160 }} className="absolute">
            <BadgeIcon size={160} color={badge.color} />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="flex gap-3">
        {[0, 1, 2].map((i) => (
          <motion.span key={i} animate={{ scale: i < taps ? 1.3 : 1 }} className={`h-6 w-6 rounded-full ring-4 ring-white ${i < taps ? 'bg-sun-500' : 'bg-white/40'}`} />
        ))}
      </div>
      <div className="text-storybook text-3xl font-extrabold">👆 × 3 — {t(badge.title)}</div>
    </div>
  )
}

export function Lesson() {
  const { activeNode, grade, bits, dispatch, t, name } = useStore()
  const node = PATHS[grade].nodes.find((n) => n.id === activeNode) as PathNode | undefined
  const [mood, setMood] = useState<Mood>('happy')
  const [line, setLine] = useState(t('letsLearn'))

  const react = useCallback((m: Mood, text: string) => {
    setMood(m)
    setLine(text)
  }, [])

  useEffect(() => {
    if (node?.type === 'badge') react('excited', t('wellDone', { name }))
    // Ollie flies the child into the lesson, then leaves them with the teacher.
    void ollieFlight.intoLesson()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node?.id])

  if (!node) return null
  const teacher = TEACHERS[node.teacher]

  /** The Bit this stop can hand over, or undefined if it has one already. */
  function availableBit(): BitId | undefined {
    const def = bitForNode(grade, node!.id)
    if (!def || bits.includes(def.id)) return undefined
    return def.id
  }

  function send(reward: RewardEvent, closing = t('youDidIt')) {
    setMood('celebrating')
    setLine(closing)
    setTimeout(() => dispatch({ type: 'complete', node: node!.id, reward }), 600)
  }

  /** Ordinary stops: a trace, a quiz, a set of learn cards. */
  const finish = (perfect: boolean) => {
    const a = perfect ? AWARD.lessonPerfect : AWARD.lesson
    send({ sparks: a.sparks, zings: a.zings, perfect })
  }

  /** The treasure-chest stop at the end of a grade's journey. */
  const finishJourney = () => {
    send({
      sparks: AWARD.journey.sparks + AWARD.bit.sparks,
      zings: AWARD.journey.zings + AWARD.bit.zings,
      perfect: true,
      badge: PATHS[grade].badge,
      bit: availableBit(),
    })
  }

  /**
   * A sample lesson. The Bit only comes out when the quiz threshold is met —
   * otherwise the lesson still completes, still pays Sparks, and Ollie simply
   * invites the child to come back and try the quiz again.
   */
  const finishSample = (badge: Parameters<typeof send>[0]['badge'], r: LessonResult) => {
    const share = r.quizTotal ? r.quizFirstTry / r.quizTotal : 0
    const earnedBit = share >= BIT_QUIZ_THRESHOLD ? availableBit() : undefined
    const base = r.perfect ? AWARD.lessonPerfect : AWARD.lesson
    const def = bitForNode(grade, node!.id)
    // The Bit stayed behind: say so kindly, and leave the stop replayable.
    const missedBit = !earnedBit && !!def && !bits.includes(def.id)
    send(
      {
        sparks: base.sparks + (earnedBit ? AWARD.bit.sparks : 0),
        zings: base.zings + (earnedBit ? AWARD.bit.zings : 0),
        perfect: r.perfect,
        badge,
        bit: earnedBit,
      },
      missedBit ? t('bitWaiting') : t('youDidIt'),
    )
  }

  const a = node.activity
  const pendingBit = bitForNode(grade, node.id)

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* The teacher's own classroom from the reference art */}
      <motion.img src={scene(node.teacher)} alt="" className="absolute inset-0 h-full w-full object-cover" initial={{ scale: 1.25 }} animate={{ scale: 1.1 }} transition={{ duration: 1.6, ease: 'easeOut' }} style={{ filter: 'blur(7px) saturate(1.1)' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 55% 45%, rgba(43,26,14,0.15) 0%, rgba(43,26,14,0.7) 100%)' }} />
      <Fireflies count={12} seed={31} />

      {/* A quiet note that this stop carries a Bit. */}
      {pendingBit && !bits.includes(pendingBit.id) && (
        <motion.div
          className="absolute left-1/2 top-[70px] z-20 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-1 md:top-[82px]"
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, type: 'spring' }}
          style={{ background: 'rgba(43,26,14,0.6)', border: `3px solid ${pendingBit.color}`, backdropFilter: 'blur(6px)' }}
        >
          <BitIcon size={24} color={pendingBit.color} />
          <span className="text-base font-extrabold text-white md:text-lg">{t(pendingBit.label)}</span>
        </motion.div>
      )}

      <div className="relative z-10 flex h-full flex-col items-center px-3 pb-4 pt-[120px] md:flex-row md:items-center md:justify-center md:gap-8 md:px-8 md:pt-[110px]">
        {/* Teacher + bubble */}
        <motion.div className="flex shrink-0 items-center gap-3 md:w-[300px] md:flex-col md:items-center md:gap-6" initial={{ x: -200, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 15 }}>
          <div className="hidden md:block">
            <Character id={node.teacher} mood={mood} size={200} showName voiceDriven />
          </div>
          <div className="md:hidden">
            <Character id={node.teacher} mood={mood} size={84} voiceDriven />
          </div>
          <div className="max-w-[17rem] md:max-w-[300px]">
            <AnimatePresence mode="wait">
              <SpeechBubble key={line} text={line} tail={window.innerWidth >= 768 ? 'top' : 'left'} />
            </AnimatePresence>
          </div>
          <span className="sr-only">{teacher.name}</span>
          {/* Voice or text: ask the teacher anything */}
          {a?.kind !== 'quiz' && a?.kind !== 'sample' && (
            <div className="hidden w-[300px] md:block">
              <AskOllie compact onAsk={(q) => react('happy', t(answerFor(q, t)))} />
            </div>
          )}
        </motion.div>

        {/* Activity */}
        <div className="no-scrollbar flex w-full flex-1 items-start justify-center overflow-y-auto py-2 md:max-w-4xl md:items-center">
          {node.type === 'badge' ? (
            <BadgeChest onOpen={finishJourney} />
          ) : a?.kind === 'sample' ? (
            a.lesson === 'shapeGarden' ? (
              <ShapeGarden onReact={react} onComplete={(r) => finishSample(SAMPLE_LESSONS.shapeGarden.badge, r)} />
            ) : a.lesson === 'letterLanterns' ? (
              <LetterLanterns onReact={react} onComplete={(r) => finishSample(SAMPLE_LESSONS.letterLanterns.badge, r)} />
            ) : (
              <NumberNest onReact={react} onComplete={(r) => finishSample(SAMPLE_LESSONS.numberNest.badge, r)} />
            )
          ) : a?.kind === 'trace' ? (
            <TracingExercise shapes={a.shapes} onReact={react} onDone={(p) => finish(p)} />
          ) : a?.kind === 'quiz' ? (
            <QuizRunner questions={a.questions} onReact={react} onDone={(p) => finish(p)} />
          ) : a?.kind === 'learn' ? (
            <div className="flex flex-col items-center gap-4">
              <h2 className="text-storybook text-4xl font-extrabold md:text-5xl">{t(a.title)}</h2>
              <LearnCards set={a.set} onReact={(text) => react('happy', text)} onDone={() => finish(true)} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
