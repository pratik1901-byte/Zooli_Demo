import { motion } from 'framer-motion'
import type { Mood } from '../../components/Character'
import { Shape } from '../../components/QuizCard'
import { TracingExercise } from '../../components/TracingExercise'
import { TRACES, type Question, type ShapeKind } from '../../data/lessons'
import { useStore } from '../../state/store'
import { QuizRunner } from '../../pages/Quiz'
import { LessonShell, type StageApi } from './LessonShell'
import { Instruction, Sorter, TapToLearn, type SortItem, type SortSlot } from './interactions'
import { SAMPLE_LESSONS, type LessonResult } from './lessonTypes'

const META = SAMPLE_LESSONS.shapeGarden

/** The three shapes this lesson is about, with a garden colour each. */
const SHAPES: { kind: ShapeKind; color: string; dark: string }[] = [
  { kind: 'circle', color: '#ffc21a', dark: '#c67c00' },
  { kind: 'square', color: '#ff5c75', dark: '#b8324a' },
  { kind: 'triangle', color: '#33aaf0', dark: '#1a6fa8' },
]

/** A shape drawn as the hollow outline of a flower bed. */
function Outline({ kind, filled }: { kind: ShapeKind; filled: boolean }) {
  const stroke = filled ? '#2f7a2c' : 'rgba(61,38,20,0.55)'
  const fill = filled ? '#7fd35f' : 'rgba(255,255,255,0.25)'
  return (
    <svg width={96} height={96} viewBox="0 0 100 100" aria-hidden>
      {kind === 'circle' && <circle cx="50" cy="50" r="38" fill={fill} stroke={stroke} strokeWidth="5" strokeDasharray={filled ? undefined : '10 8'} />}
      {kind === 'square' && <rect x="13" y="13" width="74" height="74" rx="8" fill={fill} stroke={stroke} strokeWidth="5" strokeDasharray={filled ? undefined : '10 8'} />}
      {kind === 'triangle' && <path d="M50 10 L90 88 L10 88 Z" fill={fill} stroke={stroke} strokeWidth="5" strokeLinejoin="round" strokeDasharray={filled ? undefined : '10 8'} />}
    </svg>
  )
}

/** The short quiz that closes the lesson. Retrying is always allowed. */
const QUIZ: Question[] = [
  {
    prompt: 'whichIs',
    promptVar: 'circle',
    choices: [
      { kind: 'shape', shape: 'triangle', color: '#33aaf0' },
      { kind: 'shape', shape: 'circle', color: '#ffc21a' },
      { kind: 'shape', shape: 'square', color: '#ff5c75' },
    ],
    answer: 1,
    hint: 'hintCircle',
  },
  {
    prompt: 'whichIs',
    promptVar: 'triangle',
    choices: [
      { kind: 'shape', shape: 'square', color: '#58b947' },
      { kind: 'shape', shape: 'triangle', color: '#ff8a3d' },
      { kind: 'shape', shape: 'circle', color: '#9b6fd8' },
    ],
    answer: 1,
    hint: 'hintTriangle',
  },
  {
    prompt: 'whichIs',
    promptVar: 'square',
    choices: [
      { kind: 'shape', shape: 'circle', color: '#33aaf0' },
      { kind: 'shape', shape: 'triangle', color: '#ffc21a' },
      { kind: 'shape', shape: 'square', color: '#ff5c75' },
    ],
    answer: 2,
    hint: 'hintSquare',
  },
]

/**
 * Pre-KG — Shape Garden.
 *
 * Recognise circles, squares and triangles; find them by eye; and build a
 * little hand-eye coordination by dropping each shape into its own flower bed
 * and tracing it with a finger.
 */
export function ShapeGarden({ onReact, onComplete }: { onReact: (m: Mood, text: string) => void; onComplete: (r: LessonResult) => void }) {
  const { t } = useStore()

  const items: SortItem[] = SHAPES.map((s) => ({
    id: s.kind,
    slot: s.kind,
    label: t(s.kind),
    render: <Shape shape={s.kind} color={s.color} size={84} />,
  }))

  const slots: SortSlot[] = SHAPES.map((s) => ({
    id: s.kind,
    label: t(s.kind),
    render: (filled: boolean) => <Outline kind={s.kind} filled={filled} />,
  }))

  return (
    <LessonShell
      meta={META}
      onReact={onReact}
      onComplete={onComplete}
      stages={{
        // ---- Learn: three shape flowers to tap and hear ----
        learn: (api: StageApi) => (
          <div className="flex flex-col items-center gap-4">
            <Instruction>{t('sgLearn')}</Instruction>
            <TapToLearn
              api={api}
              accent={META.accent}
              dark={META.accentDark}
              tiles={SHAPES.map((s) => ({
                id: s.kind,
                label: t(s.kind),
                color: s.color,
                render: (lit: boolean) => (
                  <motion.div animate={lit ? { rotate: [0, -10, 10, 0], scale: [1, 1.12, 1] } : { y: [0, -5, 0] }} transition={{ duration: lit ? 0.8 : 2.6, repeat: Infinity }}>
                    <Shape shape={s.kind} color={s.color} size={78} />
                  </motion.div>
                ),
              }))}
            />
          </div>
        ),

        // ---- Interact: tap or drag each shape into its matching outline ----
        interact: (api: StageApi) => (
          <div className="flex flex-col items-center gap-4">
            <Instruction>{t('sgInteract')}</Instruction>
            <Sorter items={items} slots={slots} api={api} accent={META.accent} dark={META.accentDark} seed={5} hint={t('notYet')} />
          </div>
        ),

        // ---- Practice: trace the shapes ----
        practice: (api: StageApi) => (
          <div className="flex flex-col items-center gap-3">
            <Instruction>{t('sgPractice')}</Instruction>
            <TracingExercise
              shapes={[TRACES.circle, TRACES.square, TRACES.triangle]}
              onReact={api.react}
              onDone={(perfect) => {
                if (!perfect) api.slip()
                api.next()
              }}
            />
          </div>
        ),

        // ---- Quiz: the same runner the rest of Zooli uses ----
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
