import { motion } from 'framer-motion'
import { useState } from 'react'
import type { Mood } from '../../components/Character'
import { TracingExercise } from '../../components/TracingExercise'
import { TRACES, type Question } from '../../data/lessons'
import { useStore } from '../../state/store'
import { QuizRunner } from '../../pages/Quiz'
import { LessonShell, type StageApi } from './LessonShell'
import { Instruction, PairMatcher, TapToLearn, type MatchPair } from './interactions'
import { SAMPLE_LESSONS, type LessonResult } from './lessonTypes'

const META = SAMPLE_LESSONS.letterLanterns

/** Five letters, each with a familiar object hanging from its lantern. */
const LETTERS = [
  { upper: 'A', lower: 'a', emoji: '🍎', word: 'Apple', color: '#ff5c75' },
  { upper: 'B', lower: 'b', emoji: '⚽', word: 'Ball', color: '#33aaf0' },
  { upper: 'C', lower: 'c', emoji: '🐱', word: 'Cat', color: '#ff8a3d' },
  { upper: 'D', lower: 'd', emoji: '🐶', word: 'Dog', color: '#9b6fd8' },
  { upper: 'E', lower: 'e', emoji: '🐘', word: 'Elephant', color: '#58b947' },
] as const

/** A paper lantern with a letter glowing inside it. */
function Lantern({ letter, color, lit, size = 86 }: { letter: string; color: string; lit: boolean; size?: number }) {
  return (
    <div className="relative flex flex-col items-center" style={{ width: size }}>
      <span className="h-3 w-1 rounded bg-bark-700" />
      <motion.div
        className="relative grid place-items-center rounded-[40%]"
        style={{
          width: size,
          height: size * 1.12,
          background: lit
            ? `radial-gradient(circle at 42% 32%, #fff6c8 0%, ${color} 55%, ${color} 100%)`
            : `radial-gradient(circle at 42% 32%, rgba(255,255,255,0.5) 0%, ${color}66 60%, ${color}44 100%)`,
          border: '4px solid #fff',
          boxShadow: lit ? `0 0 34px 10px ${color}aa, inset 0 -8px 0 rgba(0,0,0,0.12)` : 'inset 0 -8px 0 rgba(0,0,0,0.12)',
        }}
        animate={lit ? { y: [0, -5, 0], scale: [1, 1.04, 1] } : { y: [0, -3, 0] }}
        transition={{ duration: lit ? 1.4 : 3.2, repeat: Infinity }}
      >
        <span className="font-extrabold text-white" style={{ fontSize: size * 0.62, textShadow: '0 3px 0 rgba(61,38,20,0.5)' }}>
          {letter}
        </span>
      </motion.div>
      <span className="h-3 w-3 rounded-b-full" style={{ background: color }} />
    </div>
  )
}

const QUIZ: Question[] = [
  {
    prompt: 'letterStart',
    visual: { kind: 'emoji', emoji: '🍎' },
    choices: [{ kind: 'text', text: 'B' }, { kind: 'text', text: 'A' }, { kind: 'text', text: 'C' }],
    answer: 1,
    hint: 'hintLetter',
  },
  {
    prompt: 'llPicture',
    visual: { kind: 'emoji', emoji: '🐶' },
    choices: [{ kind: 'text', text: 'D' }, { kind: 'text', text: 'E' }, { kind: 'text', text: 'B' }],
    answer: 0,
    hint: 'hintLetter',
  },
  {
    prompt: 'llPicture',
    visual: { kind: 'emoji', emoji: '🐘' },
    choices: [{ kind: 'text', text: 'C' }, { kind: 'text', text: 'A' }, { kind: 'text', text: 'E' }],
    answer: 2,
    hint: 'hintLetter',
  },
]

/**
 * LKG — Letter Lanterns.
 *
 * Interact runs in two short rounds: first match every big letter to its small
 * letter, then match each picture to the letter its name begins with.
 */
function InteractRounds({ api }: { api: StageApi }) {
  const { t } = useStore()
  const [round, setRound] = useState<0 | 1>(0)

  const casePairs: MatchPair[] = LETTERS.map((l) => ({
    id: l.upper,
    label: `${l.upper} ${l.lower}`,
    left: <Lantern letter={l.upper} color={l.color} lit size={58} />,
    right: (
      <span className="font-extrabold" style={{ fontSize: 46, color: l.color, textShadow: '0 3px 0 rgba(0,0,0,0.12)' }}>
        {l.lower}
      </span>
    ),
  }))

  const picturePairs: MatchPair[] = LETTERS.slice(0, 4).map((l) => ({
    id: l.upper,
    label: `${l.upper} — ${l.word}`,
    left: <span className="text-5xl md:text-6xl">{l.emoji}</span>,
    right: (
      <span className="font-extrabold" style={{ fontSize: 44, color: l.color, textShadow: '0 3px 0 rgba(0,0,0,0.12)' }}>
        {l.upper}
      </span>
    ),
  }))

  if (round === 0) {
    return (
      <div className="flex flex-col items-center gap-4">
        <Instruction>{t('llInteract')}</Instruction>
        {/* Finishing round one steps forward inside the stage, not past it. */}
        <PairMatcher
          key="case"
          pairs={casePairs}
          api={{ ...api, next: () => setRound(1) }}
          accent={META.accent}
          dark={META.accentDark}
          leftTitle={t('bigLetters')}
          rightTitle={t('smallLetters')}
          seed={13}
        />
      </div>
    )
  }
  return (
    <div className="flex flex-col items-center gap-4">
      <Instruction>{t('llPicture')}</Instruction>
      <PairMatcher key="picture" pairs={picturePairs} api={api} accent={META.accent} dark={META.accentDark} leftTitle="🖼️" rightTitle={t('bigLetters')} seed={41} />
    </div>
  )
}

export function LetterLanterns({ onReact, onComplete }: { onReact: (m: Mood, text: string) => void; onComplete: (r: LessonResult) => void }) {
  const { t } = useStore()

  return (
    <LessonShell
      meta={META}
      onReact={onReact}
      onComplete={onComplete}
      stages={{
        // ---- Learn: light each lantern to hear its letter and word ----
        learn: (api: StageApi) => (
          <div className="flex flex-col items-center gap-4">
            <Instruction>{t('llLearn')}</Instruction>
            <TapToLearn
              api={api}
              accent={META.accent}
              dark={META.accentDark}
              tiles={LETTERS.map((l) => ({
                id: l.upper,
                label: `${l.upper} ${l.lower}`,
                sub: `${l.emoji} ${l.word}`,
                color: l.color,
                render: (lit: boolean) => <Lantern letter={l.upper} color={l.color} lit={lit} size={72} />,
              }))}
            />
          </div>
        ),

        // ---- Interact: upper/lower matching, then picture to first letter ----
        interact: (api: StageApi) => <InteractRounds api={api} />,

        // ---- Practice: trace the letter A ----
        practice: (api: StageApi) => (
          <div className="flex flex-col items-center gap-3">
            <Instruction>{t('llPractice')}</Instruction>
            <TracingExercise
              shapes={[TRACES.letterA]}
              onReact={api.react}
              onDone={(perfect) => {
                if (!perfect) api.slip()
                api.next()
              }}
            />
          </div>
        ),

        quiz: (api: StageApi) => (
          <QuizRunner
            questions={QUIZ}
            onReact={api.react}
            onDone={(_perfect, stats) => {
              api.reportQuiz(stats.firstTry, stats.total)
              api.next()
            }}
          />
        ),
      }}
    />
  )
}

/** The lantern art is reused by the Letter Lanterns Bit and the treasures shelf. */
export { Lantern }
