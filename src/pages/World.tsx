import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Butterflies, Clouds, FallingLeaves, Fireflies, LightRays } from '../components/Ambient'
import { Character, PrincipalOllie, SpeechBubble, type Mood } from '../components/Character'
import { ProgressBar } from '../components/ProgressBar'
import { WonderIcon } from '../components/Icons'
import { WorldTour } from '../features/tour/WorldTour'
import { loc, questForDay } from '../features/wonderflight/quests'
import { today } from '../lib/persist'
import { TEACHERS, worldClasses, type TeacherId } from '../data/teachers'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'

// Slots around the tree (percent of viewport) for wide screens.
/*
 * Where the six classrooms hang around the tree, in percent of the viewport:
 * two columns down the sides, leaving the tree itself clear in the middle and
 * the whole bottom edge free for Ollie and the Wonder Flight button, which is
 * what used to collide with the signs.
 */
const SLOTS = [
  { x: 12, y: 22 },
  { x: 88, y: 22 },
  { x: 12, y: 48 },
  { x: 88, y: 48 },
  { x: 12, y: 73 },
  { x: 88, y: 73 },
]

function useWide() {
  const q = '(min-width: 900px) and (min-aspect-ratio: 4/3)'
  const [wide, setWide] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const on = () => setWide(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return wide
}

function ClassSign({ id, index, onPick, size }: { id: TeacherId; index: number; onPick: () => void; size: number }) {
  const { t, subjects } = useStore()
  const teacher = TEACHERS[id]
  const [mood, setMood] = useState<Mood>('idle')
  const pct = subjects[teacher.subject] ?? 0
  return (
    <motion.button
      initial={{ scale: 0, y: 40, opacity: 0 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      transition={{ delay: 0.5 + index * 0.12, type: 'spring', stiffness: 200, damping: 14 }}
      whileHover={{ scale: 1.1, y: -6 }}
      whileTap={{ scale: 0.94 }}
      onHoverStart={() => setMood('happy')}
      onHoverEnd={() => setMood('idle')}
      onClick={() => {
        setMood('excited')
        onPick()
      }}
      data-tour={index === 0 ? 'classes' : undefined}
      className="group flex flex-col items-center"
    >
      <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 3 + index * 0.3, repeat: Infinity, ease: 'easeInOut', delay: index * 0.4 }}>
        <Character id={id} mood={mood} size={size} />
      </motion.div>
      {/* Hanging wooden sign */}
      <div className="relative -mt-2 flex flex-col items-center">
        <div className="flex gap-10">
          <span className="h-3 w-1 bg-bark-700" />
          <span className="h-3 w-1 bg-bark-700" />
        </div>
        <div className="wood flex min-w-[150px] flex-col items-center rounded-2xl px-4 pb-2 pt-1">
          <div className="flex items-center gap-2">
            <span className="grid h-8 min-w-8 place-items-center rounded-full px-1.5 text-base font-extrabold text-white" style={{ background: teacher.color, border: '2px solid #fff' }}>
              {teacher.emblem}
            </span>
            <span className="whitespace-nowrap text-xl font-extrabold text-cream md:text-2xl" style={{ textShadow: '0 2px 0 #2b1a0e' }}>
              {t(teacher.subject)}
            </span>
          </div>
          <div data-tour={index === 0 ? 'progress' : undefined} className="mt-1 w-full">
            <ProgressBar value={pct} height={18} showLabel={false} color="#ffc21a" dark="#c67c00" />
          </div>
        </div>
      </div>
    </motion.button>
  )
}

export function World() {
  const { t, name, lang, dispatch, questDoneToday, tourSeen } = useStore()
  const quest = questForDay(today())
  const wide = useWide()
  const classes = worldClasses(lang)
  const [zoomTo, setZoomTo] = useState<{ x: number; y: number } | null>(null)
  const [ollieMood, setOllieMood] = useState<Mood>('happy')

  // Gentle camera parallax following the pointer.
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 40, damping: 18 })
  const sy = useSpring(my, { stiffness: 40, damping: 18 })
  const bgX = useTransform(sx, (v) => v * -18)
  const bgY = useTransform(sy, (v) => v * -12)
  const fgX = useTransform(sx, (v) => v * 14)
  const fgY = useTransform(sy, (v) => v * 8)

  useEffect(() => {
    const id = setTimeout(() => setOllieMood('idle'), 2400)
    return () => clearTimeout(id)
  }, [])

  /*
   * The first time a child lands here, Ollie walks them round the place. It
   * waits for the arrival animations to settle so the tour measures the signs
   * where they finally come to rest, not where they are still flying through.
   */
  const [tour, setTour] = useState(false)
  useEffect(() => {
    if (tourSeen) return
    const id = setTimeout(() => setTour(true), 2800)
    return () => clearTimeout(id)
  }, [tourSeen])

  function pick(id: TeacherId, slot: { x: number; y: number }) {
    sfx.whoosh()
    dispatch({ type: 'teacher', teacher: id })
    setZoomTo(slot)
    setOllieMood('excited')
    setTimeout(() => dispatch({ type: 'go', screen: 'path' }), 1000)
  }

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      onPointerMove={(e) => {
        mx.set(e.clientX / window.innerWidth - 0.5)
        my.set(e.clientY / window.innerHeight - 0.5)
      }}
    >
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.5, filter: 'brightness(1.8) blur(6px)' }}
        animate={zoomTo ? { scale: 2.2, filter: 'brightness(1.1) blur(4px)' } : { scale: 1, filter: 'brightness(1) blur(0px)' }}
        transition={{ duration: zoomTo ? 1.1 : 1.8, ease: [0.5, 0, 0.2, 1] }}
        style={{ transformOrigin: zoomTo ? `${zoomTo.x}% ${zoomTo.y}%` : '50% 50%' }}
      >
        <motion.div className="absolute -inset-8" style={{ x: bgX, y: bgY }}>
          <img src="/assets/scenes/world.webp" alt="Zooli magical tree" className="animate-kenburns h-full w-full object-cover" />
        </motion.div>
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 40%, rgba(255,240,200,0) 40%, rgba(43,26,14,0.45) 100%)' }} />
        <LightRays origin="10% -8%" />
        <Clouds count={4} opacity={0.6} />
        <Fireflies count={30} seed={13} />
        <Butterflies count={3} />
        <FallingLeaves count={14} />

        {/* Glowing magic at the tree's heart */}
        <motion.div
          className="pointer-events-none absolute left-1/2 top-[44%] h-[34vmin] w-[34vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(255,226,122,0.55) 0%, rgba(255,226,122,0) 70%)' }}
          animate={{ scale: [1, 1.18, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 4, repeat: Infinity }}
        />

        {wide && (
          <motion.div className="absolute inset-0" style={{ x: fgX, y: fgY }}>
            {classes.map((id, i) => (
                <div key={id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${SLOTS[i].x}%`, top: `${SLOTS[i].y}%` }}>
                  <ClassSign id={id} index={i} size={Math.min(130, window.innerHeight * 0.14)} onPick={() => pick(id, SLOTS[i])} />
                </div>
              ))}
          </motion.div>
        )}
      </motion.div>

      {/* Ollie at the heart of the tree */}
      <motion.div
        data-tour="ollie"
        className={`absolute z-20 flex ${wide ? 'bottom-4 left-1/2 flex-col items-center gap-2' : 'left-3 top-20 items-end gap-3'}`}
        style={{ x: wide ? '-50%' : 0 }}
        initial={{ y: 200, opacity: 0 }}
        animate={{ y: 0, opacity: zoomTo ? 0 : 1 }}
        transition={{ delay: 0.8, type: 'spring', stiffness: 120 }}
      >
        {/* Wide: she stands at the foot of the tree and speaks upwards, so her
            bubble never reaches across the classroom signs beside her. */}
        {!tour && wide && (
          <div className="max-w-[18rem]">
            <SpeechBubble text={t('worldPick', { name })} tail="bottom" />
          </div>
        )}
        <PrincipalOllie mood={ollieMood} size={wide ? 112 : 92} />
        {!tour && !wide && (
          <div className="mb-6 max-w-[16rem]">
            <SpeechBubble text={t('worldPick', { name })} tail="left" />
          </div>
        )}
      </motion.div>

      {/*
        Ollie's Wonder Flight sits off to one side of the tree, clearly apart
        from the classrooms. It is always optional and never blocks a lesson.
      */}
      <motion.button
        data-tour="wonder"
        onClick={() => {
          sfx.whoosh()
          dispatch({ type: 'go', screen: 'wonder' })
        }}
        className="absolute bottom-4 right-3 z-30 flex items-center gap-2 rounded-[26px] py-2 pl-2 pr-4 text-left md:bottom-6 md:right-6"
        initial={{ x: 240, opacity: 0 }}
        animate={{ x: 0, opacity: zoomTo ? 0 : 1 }}
        transition={{ delay: 1, type: 'spring', stiffness: 120 }}
        whileHover={{ scale: 1.05, y: -4 }}
        whileTap={{ scale: 0.94 }}
        style={{ background: 'linear-gradient(180deg,#3a2f7a,#1f1750)', border: '3px solid #fff', boxShadow: '0 6px 0 #140f38, 0 14px 22px rgba(0,0,0,0.35)' }}
      >
        <motion.span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-wisteria-500 md:h-14 md:w-14" animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 3.4, repeat: Infinity }}>
          <WonderIcon size={34} />
        </motion.span>
        <span className="leading-tight">
          <span className="block max-w-[9rem] truncate text-base font-extrabold text-white md:max-w-[12rem] md:text-lg">{t('wonderFlight')}</span>
          <span className="block max-w-[9rem] truncate text-xs font-bold text-sun-400 md:max-w-[12rem] md:text-sm">
            {questDoneToday ? `✅ ${t('wonderAlreadyDone')}` : `${quest.emoji} ${loc(lang, quest.title)}`}
          </span>
        </span>
      </motion.button>

      {tour && !zoomTo && (
        <WorldTour
          onDone={() => {
            setTour(false)
            dispatch({ type: 'tourSeen' })
          }}
        />
      )}

      {/* Narrow screens: classes as a friendly grid */}
      {!wide && (
        <div className="no-scrollbar absolute inset-x-0 bottom-0 top-[42%] z-10 overflow-y-auto px-3 pb-24">
          <div className="grid grid-cols-2 justify-items-center gap-x-2 gap-y-4 sm:grid-cols-3">
            {classes.map((id, i) => (
              <ClassSign key={id} id={id} index={i} size={96} onPick={() => pick(id, { x: 50, y: 70 })} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
