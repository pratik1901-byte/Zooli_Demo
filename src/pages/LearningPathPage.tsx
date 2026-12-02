import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Fireflies, FallingLeaves } from '../components/Ambient'
import { AskOllie } from '../components/AskOllie'
import { PrincipalOllie, SpeechBubble, type Mood } from '../components/Character'
import { answerFor } from '../lib/answers'
import { BadgeIcon, BitIcon, MapIcon, SparkIcon, WingIcon } from '../components/Icons'
import { LearningPath } from '../components/LearningPath'
import { ProgressBar } from '../components/ProgressBar'
import { GRADES, PATHS, type Grade } from '../data/lessons'
import { TOTAL_BITS } from '../data/rewards'
import { portrait, TEACHERS } from '../data/teachers'
import { ollieFlight } from '../features/ollie/ollieFlight'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'

/** Pre-KG / LKG / UKG, kept visibly separate so a child only ever sees their own path. */
function GradeTabs({ value, onPick }: { value: Grade; onPick: (g: Grade) => void }) {
  const { t, done } = useStore()
  return (
    <div className="flex items-center gap-1.5">
      {GRADES.map((g) => {
        const nodes = PATHS[g.id].nodes
        const pct = Math.round(((done[g.id] - 1) / (nodes.length - 1)) * 100)
        const on = g.id === value
        return (
          <motion.button
            key={g.id}
            onClick={() => {
              if (on) return
              sfx.pop()
              onPick(g.id)
            }}
            whileHover={{ y: -3, scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            aria-pressed={on}
            className="flex flex-col items-center rounded-2xl px-2.5 py-1 md:px-4"
            style={{
              background: on ? `linear-gradient(180deg,${g.color},${g.dark})` : 'rgba(43,26,14,0.45)',
              border: `3px solid ${on ? '#fff' : 'rgba(255,255,255,0.55)'}`,
              boxShadow: on ? `0 5px 0 ${g.dark}` : 'none',
            }}
          >
            <span className="text-sm font-extrabold leading-tight text-white md:text-base">{g.label}</span>
            <span className="text-[11px] font-bold leading-tight text-sun-200 md:text-xs">
              {on ? t(g.world) : `${pct}%`}
            </span>
          </motion.button>
        )
      })}
    </div>
  )
}

/** Wings, Sparks, Badges and the Bits count, in one glanceable strip. */
function RewardStrip() {
  const { t, wings, sparks, badges, bits } = useStore()
  const cells = [
    { icon: <WingIcon size={26} />, value: String(wings), label: t('wings'), accent: '#ff8a3d' },
    { icon: <SparkIcon size={26} />, value: String(sparks), label: t('sparks'), accent: '#ffc21a' },
    { icon: <BadgeIcon size={26} />, value: String(badges.length), label: t('badges'), accent: '#ff5c75' },
    { icon: <BitIcon size={24} />, value: `${bits.length}/${TOTAL_BITS}`, label: t('bits'), accent: '#9b6fd8' },
  ]
  return (
    <div className="flex items-stretch gap-1.5">
      {cells.map((c) => (
        <div
          key={c.label}
          className="flex min-w-[64px] flex-1 flex-col items-center rounded-2xl px-1 py-1"
          style={{ background: 'rgba(255,248,234,0.92)', border: `3px solid ${c.accent}`, boxShadow: `0 3px 0 ${c.accent}` }}
        >
          <span className="flex items-center gap-1">
            {c.icon}
            <span className="text-lg font-extrabold text-bark-800">{c.value}</span>
          </span>
          <span className="text-[11px] font-extrabold leading-none text-bark-600">{c.label}</span>
        </div>
      ))}
    </div>
  )
}

export function LearningPathPage() {
  const { t, name, grade, teacher, done, dispatch } = useStore()
  const path = PATHS[grade]
  const g = GRADES.find((x) => x.id === grade)!
  const doneCount = done[grade]
  // Exclude the start flag from the adventure percentage.
  const pct = Math.round(((doneCount - 1) / (path.nodes.length - 1)) * 100)
  const allDone = doneCount >= path.nodes.length
  const [line, setLine] = useState(() => (allDone ? t('allDone') : pct >= 50 ? t('halfway') : t('pathIntro', { name })))
  const [mood, setMood] = useState<Mood>(pct >= 50 ? 'excited' : 'happy')
  const tch = TEACHERS[teacher]

  useEffect(() => {
    setLine(allDone ? t('allDone') : pct >= 50 ? t('halfway') : t('pathIntro', { name }))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, grade])

  useEffect(() => {
    const id = setTimeout(() => setMood('idle'), 3000)
    return () => clearTimeout(id)
  }, [line])

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0">
        <img src="/assets/scenes/world.webp" alt="" className="h-full w-full scale-110 object-cover" style={{ filter: 'blur(10px) saturate(1.2)' }} />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(159,220,255,0.55) 0%, rgba(127,211,95,0.55) 45%, rgba(62,154,54,0.75) 100%)' }} />
      </div>
      <Fireflies count={18} seed={3} />
      <FallingLeaves count={8} seed={9} />

      {/* Today's Adventure board: class, teacher, progress and rewards */}
      <motion.div className="absolute left-1/2 top-[84px] z-20 w-[min(560px,94vw)] md:top-[96px]" style={{ x: '-50%' }} initial={{ y: -140 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 150, damping: 15 }}>
        <div className="wood flex flex-col gap-2 rounded-[28px] px-3 py-2.5 md:px-4">
          <div className="flex items-center gap-3">
            <img src={portrait(tch.id)} alt={tch.name} className="h-14 w-14 shrink-0 rounded-full object-cover ring-4 ring-sun-400" />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-xl font-extrabold text-cream md:text-2xl" style={{ textShadow: '0 2px 0 #2b1a0e' }}>
                  {t('todaysAdventure')}
                </span>
                <span className="shrink-0 rounded-full px-2.5 text-sm font-extrabold text-white" style={{ background: g.color }}>
                  {t(tch.subject)}
                </span>
              </div>
              <ProgressBar value={pct} height={24} className="mt-1" color="#ffc21a" dark="#c67c00" />
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <GradeTabs value={grade} onPick={(gg) => dispatch({ type: 'grade', grade: gg })} />
            <RewardStrip />
          </div>
        </div>
      </motion.div>

      {/* Scrolling path */}
      <div className="no-scrollbar absolute inset-0 overflow-y-auto pb-40 pt-[300px] md:pt-[310px]">
        <LearningPath
          nodes={path.nodes}
          done={doneCount}
          childInitial={(name.trim()[0] ?? '✦').toUpperCase()}
          trackKey={grade}
          onOpen={(n) => {
            if (n.type === 'start') {
              sfx.pop()
              setLine(t('pathIntro', { name }))
              setMood('happy')
              return
            }
            sfx.whoosh()
            dispatch({ type: 'open', node: n.id })
          }}
          onLocked={() => {
            sfx.gentle()
            setLine(t('lockedMsg'))
            setMood('encouraging')
          }}
        />
      </div>

      {/* Ollie guide */}
      <motion.div className="absolute bottom-4 left-3 z-30 flex items-end gap-3 md:bottom-6 md:left-6" initial={{ x: -300 }} animate={{ x: 0 }} transition={{ delay: 0.4, type: 'spring', stiffness: 120 }}>
        <PrincipalOllie mood={mood} size={110} />
        <div className="mb-8 max-w-[15rem] md:max-w-xs">
          <SpeechBubble key={line} text={line} tail="left" />
        </div>
      </motion.div>

      {/* Ask Ollie: type or speak */}
      <div className="absolute bottom-6 left-1/2 z-30 hidden w-[min(440px,36vw)] -translate-x-1/2 lg:block">
        <AskOllie
          compact
          onAsk={(q) => {
            setLine(t(answerFor(q, t)))
            setMood('happy')
          }}
        />
      </div>

      {/* Back to the magical tree */}
      <motion.button
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.92 }}
        onClick={() => {
          sfx.whoosh()
          void ollieFlight.backToTree()
          dispatch({ type: 'go', screen: 'world' })
        }}
        className="absolute bottom-5 right-4 z-30 flex items-center gap-2 rounded-full bg-cream py-2 pl-2 pr-5 text-xl font-extrabold text-bark-800 md:bottom-7 md:right-6"
        style={{ border: '3px solid #fff', boxShadow: '0 5px 0 #7a5130, 0 10px 16px rgba(0,0,0,0.25)' }}
      >
        <MapIcon size={40} />
        <span>Zooli</span>
      </motion.button>
    </div>
  )
}
