import { AnimatePresence, motion, type Variants } from 'framer-motion'
import { useEffect, useState } from 'react'
import { RoundButton } from './components/GameButton'
import { BackIcon, ChestIcon, SpeakerIcon } from './components/Icons'
import { LanguageSelector } from './components/LanguageSelector'
import { RewardSequence } from './components/RewardSequence'
import { FlyLayer, StatsBar } from './components/RewardSystem'
import { WingSweep } from './components/WingSweep'
import { GRADES } from './data/lessons'
import { IntroVideo } from './features/intro/IntroVideo'
import { OllieFlightLayer } from './features/ollie/OllieFlightLayer'
import { ollieFlight } from './features/ollie/ollieFlight'
import { TotemReveal } from './features/rewards/TotemReveal'
import { Teleport } from './features/transitions/Teleport'
import { WonderFlight } from './features/wonderflight/WonderFlight'
import { sceneFx } from './lib/fx'
import { music } from './lib/music'
import { Lesson } from './pages/Lesson'
import { LearningPathPage } from './pages/LearningPathPage'
import { Rewards } from './pages/Rewards'
import { Welcome } from './pages/Welcome'
import { World } from './pages/World'
import { useStore, type Screen } from './state/store'

const VARIANTS: Record<Screen, Variants> = {
  intro: { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } },
  world: { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0, scale: 1.08 } },
  path: { initial: { opacity: 0, scale: 0.92, y: 40 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 1.05 } },
  activity: { initial: { opacity: 0, scale: 1.15 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.9, y: 60 } },
  treasure: { initial: { opacity: 0, y: 80 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: 80 } },
  wonder: { initial: { opacity: 0, scale: 1.06 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.96 } },
}

function MusicToggle() {
  const { t } = useStore()
  const [on, setOn] = useState(true)
  return (
    <RoundButton
      label={t('music')}
      onClick={() => {
        music.setEnabled(!on)
        setOn(!on)
      }}
    >
      <svg width="30" height="30" viewBox="0 0 64 64" aria-hidden>
        <path d="M24 46 V14 L52 8 V40" stroke="#3d2614" strokeWidth="5" fill="none" strokeLinejoin="round" />
        <ellipse cx="18" cy="46" rx="8" ry="6.5" fill="#9b6fd8" stroke="#3d2614" strokeWidth="3" />
        <ellipse cx="46" cy="40" rx="8" ry="6.5" fill="#9b6fd8" stroke="#3d2614" strokeWidth="3" />
        {!on && <path d="M10 10 L54 54" stroke="#e2445c" strokeWidth="6" strokeLinecap="round" />}
      </svg>
    </RoundButton>
  )
}

function TopBar() {
  const { screen, name, grade, dispatch, sound, t } = useStore()
  const g = GRADES.find((x) => x.id === grade)!
  const back = screen === 'activity' ? 'path' : screen === 'treasure' ? 'path' : screen === 'path' ? 'world' : null
  return (
    <motion.header className="pointer-events-none fixed inset-x-0 top-0 z-[90] flex items-start justify-between gap-2 px-3 pt-3 md:px-6 md:pt-4" initial={{ y: -120 }} animate={{ y: 0 }} transition={{ type: 'spring', stiffness: 140, damping: 16, delay: 0.3 }}>
      <div className="pointer-events-auto flex items-center gap-2 md:gap-3">
        {back && (
          <RoundButton
            label={t('back')}
            onClick={() => {
              // Leaving the path means flying home, so Ollie leads the way.
              if (back === 'world') void ollieFlight.backToTree()
              dispatch({ type: 'go', screen: back })
            }}
          >
            <BackIcon size={30} />
          </RoundButton>
        )}
        <div className="hidden items-center gap-2 rounded-full py-1 pl-1 pr-4 sm:flex" style={{ background: 'rgba(43,26,14,0.55)', border: '3px solid #fff', backdropFilter: 'blur(6px)' }}>
          <span className="grid h-11 w-11 place-items-center rounded-full text-2xl font-extrabold text-white" style={{ background: `linear-gradient(180deg, ${g.color}, ${g.dark})` }}>
            {(name.trim()[0] ?? '✦').toUpperCase()}
          </span>
          <div className="leading-tight">
            <div className="max-w-[9rem] truncate text-lg font-extrabold text-white">{name || 'Explorer'}</div>
            <div className="text-xs font-bold text-sun-400">{g.label}</div>
          </div>
        </div>
        <div data-tour="stats">
          <StatsBar compact={screen === 'activity' || window.innerWidth < 640} />
        </div>
      </div>
      <div className="pointer-events-auto flex items-center gap-2 md:gap-3">
        {screen !== 'treasure' && (
          <div data-tour="treasure">
            <RoundButton label={t('myTreasure')} onClick={() => dispatch({ type: 'go', screen: 'treasure' })} color="#ffd54f">
              <ChestIcon size={36} />
            </RoundButton>
          </div>
        )}
        <MusicToggle />
        <RoundButton label="Sound" onClick={() => dispatch({ type: 'toggleSound' })}>
          <SpeakerIcon size={30} off={!sound} />
        </RoundButton>
        <div className="hidden md:block">
          <LanguageSelector />
        </div>
      </div>
    </motion.header>
  )
}

export default function App() {
  const { screen, reward, intro, totemAssembling, dispatch } = useStore()
  const [wing, setWing] = useState<{ id: number; onCovered: () => void } | null>(null)
  const [teleport, setTeleport] = useState<{ id: number; onCovered: () => void } | null>(null)
  useEffect(() => sceneFx.onWing((onCovered) => setWing({ id: Date.now(), onCovered })), [])
  useEffect(() => sceneFx.onTeleport((onCovered) => setTeleport({ id: Date.now(), onCovered })), [])

  // Preload the big scene art so transitions never flash.
  useEffect(() => {
    ;['world', 'tree', 'fox', 'dolphin', 'flamingo', 'deer', 'turtle'].forEach((n) => {
      const img = new Image()
      img.src = `/assets/scenes/${n}.webp`
    })
  }, [])

  const v = VARIANTS[screen]
  return (
    <div className="relative h-full w-full overflow-hidden bg-bark-900">
      <AnimatePresence mode="wait">
        {/* data-scene: the teleport winds this whole view into the tornado. */}
        <motion.main data-scene key={screen} className="absolute inset-0" variants={v} initial="initial" animate="animate" exit="exit" transition={{ duration: 0.55, ease: [0.4, 0, 0.2, 1] }}>
          {screen === 'intro' && <Welcome />}
          {screen === 'world' && <World />}
          {screen === 'path' && <LearningPathPage />}
          {screen === 'activity' && <Lesson />}
          {screen === 'treasure' && <Rewards />}
          {screen === 'wonder' && <WonderFlight />}
        </motion.main>
      </AnimatePresence>
      {screen !== 'intro' && <TopBar />}
      <AnimatePresence>{reward && <RewardSequence />}</AnimatePresence>
      {/* All six Bits are in: assemble the Totem. */}
      <AnimatePresence>{totemAssembling && !reward && <TotemReveal />}</AnimatePresence>
      <FlyLayer />
      <OllieFlightLayer />
      {wing && <WingSweep key={wing.id} duration={1.5} onCovered={wing.onCovered} onDone={() => setWing(null)} />}
      {teleport && <Teleport key={teleport.id} onCovered={teleport.onCovered} onDone={() => setTeleport(null)} />}

      {/*
        The introduction video, on the very first launch only. It sits above
        everything and fades away into whatever the app has already rendered
        underneath, so the hand-off is one continuous shot.
      */}
      <AnimatePresence>
        {intro === 'pending' && (
          <IntroVideo
            key="intro-video"
            onFinish={(outcome) => dispatch({ type: 'intro', intro: outcome === 'played' ? 'done' : 'unavailable' })}
          />
        )}
      </AnimatePresence>
    </div>
  )
}
