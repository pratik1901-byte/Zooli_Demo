import { motion } from 'framer-motion'
import { useState } from 'react'
import type { Mood } from '../../components/Character'
import { CheckIcon } from '../../components/Icons'
import type { Question } from '../../data/lessons'
import { NUMERALS } from '../../i18n/strings'
import { starBurst } from '../../lib/fx'
import { sfx } from '../../lib/sound'
import { useStore } from '../../state/store'
import { QuizRunner } from '../../pages/Quiz'
import { LessonShell, type StageApi } from './LessonShell'
import { DoneButton, Instruction, Sorter, TapToLearn, type SortItem, type SortSlot } from './interactions'
import { SAMPLE_LESSONS, type LessonResult } from './lessonTypes'

const META = SAMPLE_LESSONS.numberNest

const COUNTS = [1, 2, 3, 4, 5] as const
const NEST_COLORS = ['#ff5c75', '#ff8a3d', '#ffc21a', '#58b947', '#33aaf0']

/** A twiggy nest holding a given number of eggs. */
function Nest({ eggs, color, label, dim }: { eggs: number; color: string; label?: string; dim?: boolean }) {
  return (
    <div className="relative grid place-items-center" style={{ width: 92, height: 76, opacity: dim ? 0.55 : 1 }}>
      <div className="absolute bottom-0 h-11 w-[88px] rounded-b-full rounded-t-[30%]" style={{ background: 'repeating-linear-gradient(100deg, #a8703c 0 5px, #7a5130 5px 10px)', border: '3px solid #4a2e17' }} />
      <div className="absolute bottom-5 flex flex-wrap justify-center gap-0.5" style={{ maxWidth: 74 }}>
        {Array.from({ length: eggs }).map((_, i) => (
          <motion.span
            key={i}
            className="block rounded-[50%]"
            style={{ width: 17, height: 22, background: `radial-gradient(circle at 34% 28%, #fff 0%, ${color} 70%)`, border: '2px solid rgba(61,38,20,0.4)' }}
            animate={{ y: [0, -2, 0] }}
            transition={{ duration: 2 + i * 0.2, repeat: Infinity }}
          />
        ))}
      </div>
      {label && (
        <span className="absolute -top-3 grid h-8 w-8 place-items-center rounded-full bg-white text-lg font-extrabold text-bark-800 ring-[3px] ring-white" style={{ boxShadow: `0 3px 0 ${color}` }}>
          {label}
        </span>
      )}
    </div>
  )
}

/** Visual addition: two small clutches joined into one count. */
function AddEggs({ a, b, onReveal }: { a: number; b: number; onReveal: () => void }) {
  const { lang, t } = useStore()
  const [shown, setShown] = useState(false)
  const total = a + b
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="parchment flex flex-wrap items-center justify-center gap-3 rounded-[32px] px-5 py-4">
        <Nest eggs={a} color="#ffc21a" label={NUMERALS[lang][a] ?? String(a)} />
        <span className="text-5xl font-extrabold text-berry-600">+</span>
        <Nest eggs={b} color="#33aaf0" label={NUMERALS[lang][b] ?? String(b)} />
        <span className="text-5xl font-extrabold text-bark-700">=</span>
        <motion.button
          onClick={() => {
            if (shown) return
            sfx.correct()
            starBurst({ x: 0.5, y: 0.5 })
            setShown(true)
            window.setTimeout(onReveal, 900)
          }}
          animate={shown ? { scale: 1 } : { scale: [1, 1.1, 1] }}
          transition={{ duration: 1.3, repeat: shown ? 0 : Infinity }}
          className="grid h-24 w-24 place-items-center rounded-3xl text-5xl font-extrabold text-bark-800"
          style={{ background: shown ? 'linear-gradient(180deg,#eaffdc,#c9f0a8)' : '#ffd54f', border: '5px solid #fff', boxShadow: `0 7px 0 ${shown ? '#2f7a2c' : '#c67c00'}` }}
          aria-label={t('nnAdd')}
        >
          {shown ? (NUMERALS[lang][total] ?? total) : '?'}
        </motion.button>
      </div>
      {shown && (
        <div className="flex items-center gap-2 text-storybook text-2xl font-extrabold">
          <CheckIcon size={26} /> {a} + {b} = {total}
        </div>
      )}
    </div>
  )
}

type Pattern = { id: string; shown: (number | null)[]; answer: number; options: number[] }

const PATTERNS: Pattern[] = [
  { id: 'p1', shown: [1, 2, 3, null], answer: 4, options: [6, 4, 2] },
  { id: 'p2', shown: [2, 4, 6, null], answer: 8, options: [8, 7, 5] },
  { id: 'p3', shown: [5, 4, 3, null], answer: 2, options: [1, 6, 2] },
]

/** Finish the number pattern. Wrong taps just wiggle and wait. */
function PatternPractice({ api }: { api: StageApi }) {
  const { t, lang } = useStore()
  const [at, setAt] = useState(0)
  const [solved, setSolved] = useState<string[]>([])
  const [shake, setShake] = useState<number | null>(null)
  const p = PATTERNS[at]
  const allDone = solved.length === PATTERNS.length
  const num = (n: number) => NUMERALS[lang][n] ?? String(n)

  if (allDone) {
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="text-storybook text-2xl font-extrabold">🎉 {t('allMatched')}</div>
        <DoneButton accent={META.accent} dark={META.accentDark} onClick={api.next} />
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <Instruction>{t('nnPattern')}</Instruction>
      <div className="parchment flex items-center gap-2 rounded-[30px] px-5 py-4 md:gap-4">
        {p.shown.map((n, i) => (
          <motion.span
            key={i}
            className="grid h-20 w-16 place-items-center rounded-2xl text-4xl font-extrabold md:h-24 md:w-20 md:text-5xl"
            animate={n === null ? { scale: [1, 1.08, 1] } : {}}
            transition={{ duration: 1.2, repeat: Infinity }}
            style={
              n === null
                ? { border: '4px dashed #e2445c', background: 'rgba(255,255,255,0.6)', color: '#e2445c' }
                : { background: '#fff', color: '#3d2614', boxShadow: '0 5px 0 #d9b48a' }
            }
          >
            {n === null ? '?' : num(n)}
          </motion.span>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-3 md:gap-5">
        {p.options.map((o, i) => (
          <motion.button
            key={o}
            animate={shake === o ? { x: [0, -12, 12, -8, 8, 0] } : { x: 0 }}
            transition={{ duration: 0.5 }}
            whileTap={{ scale: 0.92 }}
            whileHover={{ y: -6, scale: 1.05 }}
            onClick={() => {
              if (o === p.answer) {
                sfx.correct()
                starBurst({ x: 0.5, y: 0.5 })
                api.react('happy', t('matchedIt'))
                setSolved((s) => [...s, p.id])
                window.setTimeout(() => setAt((a) => Math.min(a + 1, PATTERNS.length - 1)), 850)
              } else {
                sfx.gentle()
                api.slip()
                setShake(o)
                window.setTimeout(() => setShake(null), 520)
                api.react('encouraging', t('notYet'))
              }
            }}
            className="grid h-24 w-24 place-items-center rounded-[26px] text-5xl font-extrabold text-bark-800 md:h-28 md:w-28"
            style={{ background: '#fffaf0', border: '6px solid #fff', boxShadow: `0 8px 0 ${NEST_COLORS[i % NEST_COLORS.length]}` }}
          >
            {num(o)}
          </motion.button>
        ))}
      </div>
      <span className="rounded-full bg-white/85 px-4 py-0.5 text-lg font-bold text-bark-700">
        {solved.length}/{PATTERNS.length}
      </span>
    </div>
  )
}

/** Learn stage: counting, then one visual addition. */
function LearnThenAdd({ api }: { api: StageApi }) {
  const { t, lang } = useStore()
  const [phase, setPhase] = useState<'count' | 'add'>('count')

  if (phase === 'count') {
    return (
      <div className="flex flex-col items-center gap-4">
        <Instruction>{t('nnLearn')}</Instruction>
        <TapToLearn
          api={{ ...api, next: () => setPhase('add') }}
          accent={META.accent}
          dark={META.accentDark}
          tiles={COUNTS.map((n, i) => ({
            id: `n${n}`,
            label: NUMERALS[lang][n] ?? String(n),
            sub: `${n} 🥚`,
            color: NEST_COLORS[i],
            render: () => <Nest eggs={n} color={NEST_COLORS[i]} />,
          }))}
        />
      </div>
    )
  }
  return (
    <div className="flex flex-col items-center gap-4">
      <Instruction>{t('nnAdd')}</Instruction>
      <AddEggs a={2} b={3} onReveal={api.next} />
    </div>
  )
}

const QUIZ: Question[] = [
  {
    prompt: 'countApples',
    visual: { kind: 'apples', n: 4 },
    choices: [{ kind: 'text', text: '3' }, { kind: 'text', text: '4' }, { kind: 'text', text: '5' }],
    answer: 1,
    hint: 'hintCount',
  },
  {
    prompt: 'addQ',
    visual: { kind: 'add', a: 3, b: 2 },
    choices: [{ kind: 'text', text: '4' }, { kind: 'text', text: '6' }, { kind: 'text', text: '5' }],
    answer: 2,
    hint: 'hintAdd',
  },
  {
    prompt: 'nnPattern',
    visual: { kind: 'word', parts: ['2', '4', '_'], emoji: '🥚' },
    choices: [{ kind: 'text', text: '5' }, { kind: 'text', text: '6' }, { kind: 'text', text: '3' }],
    answer: 1,
    hint: 'hintCount',
  },
]

/**
 * UKG — Number Nest.
 *
 * Count eggs in groups, sort each clutch into the nest with the matching
 * number, meet addition as two clutches joining, and finish number patterns.
 */
export function NumberNest({ onReact, onComplete }: { onReact: (m: Mood, text: string) => void; onComplete: (r: LessonResult) => void }) {
  const { t, lang } = useStore()
  const groups = [2, 3, 4, 5]

  const items: SortItem[] = groups.map((n) => ({
    id: `g${n}`,
    slot: `s${n}`,
    label: String(n),
    render: (
      <div className="flex flex-wrap justify-center gap-0.5" style={{ maxWidth: 88 }}>
        {Array.from({ length: n }).map((_, i) => (
          <span key={i} className="block rounded-[50%]" style={{ width: 20, height: 26, background: 'radial-gradient(circle at 34% 28%, #fff 0%, #ffd54f 70%)', border: '2px solid rgba(61,38,20,0.4)' }} />
        ))}
      </div>
    ),
  }))

  const slots: SortSlot[] = groups.map((n, i) => ({
    id: `s${n}`,
    label: String(n),
    render: (filled: boolean) => <Nest eggs={filled ? n : 0} color={NEST_COLORS[i]} label={NUMERALS[lang][n] ?? String(n)} dim={!filled} />,
  }))

  return (
    <LessonShell
      meta={META}
      onReact={onReact}
      onComplete={onComplete}
      stages={{
        learn: (api: StageApi) => <LearnThenAdd api={api} />,

        interact: (api: StageApi) => (
          <div className="flex flex-col items-center gap-4">
            <Instruction>{t('nnInteract')}</Instruction>
            <Sorter items={items} slots={slots} api={api} accent={META.accent} dark={META.accentDark} seed={23} hint={t('hintCount')} />
          </div>
        ),

        practice: (api: StageApi) => <PatternPractice api={api} />,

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
