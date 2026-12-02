import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import type { Mood } from '../components/Character'
import { ProgressBar } from '../components/ProgressBar'
import { QuizCard } from '../components/QuizCard'
import type { Question } from '../data/lessons'
import { AWARD } from '../data/rewards'
import { burstConfetti, fx, pointOf, starBurst } from '../lib/fx'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'

/** How the child did on a quiz. `firstTry` drives the Bit threshold. */
export type QuizStats = { total: number; firstTry: number }

export function QuizRunner({
  questions,
  onReact,
  onDone,
}: {
  questions: Question[]
  onReact: (mood: Mood, text: string) => void
  onDone: (perfect: boolean, stats: QuizStats) => void
}) {
  const { t, dispatch } = useStore()
  const [qi, setQi] = useState(0)
  const [answered, setAnswered] = useState(0)
  const wrongTotal = useRef(0)
  /** Wrong taps on the question currently showing. */
  const wrongHere = useRef(0)
  /** Questions answered right with no wrong tap before them. */
  const firstTry = useRef(0)
  const q = questions[qi]

  useEffect(() => {
    wrongHere.current = 0
    onReact('thinking', t(q.prompt, q.promptVar ? { x: t(q.promptVar) } : undefined))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qi, t])

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex w-[min(520px,90vw)] items-center gap-3">
        <ProgressBar value={(answered / questions.length) * 100} height={24} showLabel={false} color="#58b947" dark="#2f7a2c" className="flex-1" />
        <span className="rounded-full bg-white/90 px-3 text-lg font-extrabold text-bark-800">
          {Math.min(qi + 1, questions.length)}/{questions.length}
        </span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={qi} className="w-full" initial={{ x: 120, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -120, opacity: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 22 }}>
          <QuizCard
            q={q}
            onCorrect={(el) => {
              sfx.correct()
              if (wrongHere.current === 0) firstTry.current += 1
              const p = pointOf(el)
              burstConfetti({ x: p.x / window.innerWidth, y: p.y / window.innerHeight }, 0.8)
              starBurst({ x: p.x / window.innerWidth, y: p.y / window.innerHeight })
              const word = qi % 2 === 0 ? t('greatJob') : t('wonderful')
              onReact(qi % 2 === 0 ? 'happy' : 'excited', `${word} ✨`)
              setAnswered((a) => a + 1)
              // A few Zings fly into the counter for every right answer.
              void fx
                .fly('zing', p, 4)
                .then(() => dispatch({ type: 'earn', sparks: AWARD.quizAnswer.sparks, zings: AWARD.quizAnswer.zings }))
              setTimeout(() => {
                if (qi < questions.length - 1) setQi((i) => i + 1)
                else onDone(wrongTotal.current === 0, { total: questions.length, firstTry: firstTry.current })
              }, 1900)
            }}
            onWrong={() => {
              // A wrong answer is never punished: the hint comes out and the child retries.
              wrongTotal.current += 1
              wrongHere.current += 1
              sfx.gentle()
              onReact('encouraging', `${t('tryAgain')} ${t(q.hint)}`)
            }}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
