import { motion } from 'framer-motion'
import { Fireflies, Twinkles } from '../components/Ambient'
import { PrincipalOllie, SpeechBubble } from '../components/Character'
import { BadgeIcon, SparkIcon, TotemIcon, WingIcon, ZingIcon } from '../components/Icons'
import { ProgressBar } from '../components/ProgressBar'
import { RollingNumber } from '../components/RewardSystem'
import { GRADES, PATHS } from '../data/lessons'
import { BADGES, BADGE_ORDER, TOTAL_BITS } from '../data/rewards'
import { portrait, worldClasses, TEACHERS } from '../data/teachers'
import { BitsBoard } from '../features/rewards/BitsBoard'
import { TotemArt } from '../features/rewards/TotemArt'
import { useStore } from '../state/store'

const BAR_COLORS: [string, string][] = [
  ['#33aaf0', '#1a6fa8'],
  ['#ff8a3d', '#c4531a'],
  ['#ffc21a', '#c67c00'],
  ['#ff5c75', '#b8324a'],
  ['#58b947', '#2f7a2c'],
  ['#9b6fd8', '#6a3fa0'],
]

/**
 * One treasure on the shelf: a big friendly illustration, the number, the
 * ZOOLI name underneath. Nothing here reads like a dashboard metric.
 */
function Treasure({
  icon,
  value,
  label,
  note,
  color,
  dark,
  delay,
}: {
  icon: React.ReactNode
  value: number
  label: string
  note?: string
  color: string
  dark: string
  delay: number
}) {
  return (
    <motion.div
      className="flex flex-1 flex-col items-center rounded-[28px] bg-white px-2 py-3"
      style={{ border: `5px solid ${color}`, boxShadow: `0 6px 0 ${dark}` }}
      initial={{ y: 50, opacity: 0, rotate: -4 }}
      animate={{ y: 0, opacity: 1, rotate: 0 }}
      transition={{ delay, type: 'spring', stiffness: 200, damping: 16 }}
      whileHover={{ y: -8, rotate: 2 }}
    >
      <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 2.2, repeat: Infinity, delay }}>
        {icon}
      </motion.div>
      <RollingNumber value={value} from={0} className="text-3xl font-extrabold text-bark-800 md:text-4xl" />
      <span className="text-sm font-extrabold text-bark-700 md:text-base">{label}</span>
      {note && <span className="text-center text-[11px] font-bold leading-tight text-bark-500">{note}</span>}
    </motion.div>
  )
}

/**
 * My Treasures — the child's own collection room.
 *
 * Wings, Zings, Sparks, Badges, Bits and the Totem, laid out like a shelf of
 * keepsakes rather than a report. Everything shown here is earned and saved.
 */
export function Rewards() {
  const { t, name, sparks, zings, wings, badges, bits, totem, subjects, lang, done, dispatch } = useStore()
  const classes = worldClasses(lang)
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

  const card = (delay: number) => ({
    initial: { y: 60, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: { delay, type: 'spring' as const, stiffness: 160, damping: 16 },
  })

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className="absolute inset-0">
        <img src="/assets/scenes/tree.webp" alt="" className="h-full w-full scale-110 object-cover" style={{ filter: 'blur(12px) brightness(0.7)' }} />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(90,60,140,0.35) 0%, rgba(20,11,31,0.8) 100%)' }} />
      </div>
      <Fireflies count={20} seed={41} />
      <Twinkles count={18} seed={9} />

      <div className="no-scrollbar absolute inset-0 overflow-y-auto px-3 pb-10 pt-[92px] md:px-8 md:pt-[104px]">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-[1.05fr_1fr]">
          {/* ---- The treasure shelf ---- */}
          <motion.section {...card(0.05)} className="parchment rounded-[36px] p-5 md:p-7">
            <div className="flex items-center gap-3">
              <motion.span className="text-5xl" animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 3.4, repeat: Infinity }} aria-hidden>
                🧰
              </motion.span>
              <div className="min-w-0">
                <h1 className="text-3xl font-extrabold text-bark-800 md:text-4xl">{t('myTreasure')}</h1>
                <p className="text-lg font-bold text-bark-600 md:text-xl">{t('wellDone', { name })}</p>
              </div>
            </div>

            {/* Wings first: the streak is the heart of coming back. */}
            <div className="mt-5 rounded-3xl bg-white/80 p-4">
              <div className="mb-2 flex items-center gap-2 text-xl font-extrabold text-bark-800">
                <WingIcon size={32} /> {t('wings')} · {wings > 0 ? t('wingsStreak', { n: wings }) : t('wingsHint')}
              </div>
              <div className="flex justify-between">
                {days.map((d, i) => {
                  const lit = i < Math.min(wings, 7)
                  return (
                    <div key={i} className="flex flex-col items-center gap-1">
                      <motion.div
                        className={`grid h-11 w-11 place-items-center rounded-full ${lit ? '' : 'bg-bark-100'}`}
                        style={lit ? { background: 'linear-gradient(180deg,#ffd54f,#ff8a3d)', boxShadow: '0 4px 0 #c4531a' } : undefined}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.4 + i * 0.08, type: 'spring' }}
                      >
                        {lit ? <WingIcon size={28} /> : <span className="h-3 w-3 rounded-full bg-bark-300" />}
                      </motion.div>
                      <span className="text-sm font-bold text-bark-600">{d}</span>
                    </div>
                  )
                })}
              </div>
              <p className="mt-2 text-center text-sm font-bold text-bark-500">{t('wingsHint')}</p>
            </div>

            {/* Zings, Sparks, Badges */}
            <div className="mt-4 flex gap-3">
              <Treasure icon={<ZingIcon size={50} />} value={zings} label={t('zings')} color="#3cc8f0" dark="#0f5b9e" delay={0.15} />
              <Treasure icon={<SparkIcon size={52} />} value={sparks} label={t('sparks')} color="#ffc21a" dark="#c67c00" delay={0.25} />
              <Treasure
                icon={<BadgeIcon size={52} />}
                value={badges.length}
                label={t('badges')}
                note={`${badges.length}/${BADGE_ORDER.length}`}
                color="#ff5c75"
                dark="#b8324a"
                delay={0.35}
              />
            </div>
          </motion.section>

          {/* ---- Bits and the Totem ---- */}
          <motion.section {...card(0.15)} className="parchment flex flex-col items-center rounded-[36px] p-5 md:p-7">
            {totem ? (
              <>
                <h2 className="mb-1 text-3xl font-extrabold text-bark-800">{t('totem')}</h2>
                <p className="mb-3 text-center text-lg font-bold text-leaf-700">✨ {t('totemComplete')}</p>
                <motion.div
                  className="relative rounded-[20px] p-2"
                  style={{ border: '5px solid #ffc21a', boxShadow: '0 7px 0 #c67c00, 0 0 40px 10px rgba(255,213,79,0.5)', background: '#ffe9a8' }}
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 3.2, repeat: Infinity }}
                >
                  <TotemArt width={Math.min(330, Math.max(240, window.innerWidth * 0.6))} />
                  <motion.span className="absolute -right-4 -top-4" animate={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 2.6, repeat: Infinity }}>
                    <TotemIcon size={54} />
                  </motion.span>
                </motion.div>
                <div className="mt-4 w-full">
                  <BitsBoard compact />
                </div>
              </>
            ) : (
              <>
                <h2 className="mb-3 text-3xl font-extrabold text-bark-800">
                  {t('bits')} & {t('totem')}
                </h2>
                <BitsBoard />
                <div className="mt-4 w-full">
                  <ProgressBar value={(bits.length / TOTAL_BITS) * 100} color="#9b6fd8" dark="#6a3fa0" height={26} />
                </div>
              </>
            )}
          </motion.section>

          {/* ---- Badge shelf ---- */}
          <motion.section {...card(0.25)} className="parchment rounded-[36px] p-5 md:p-7">
            <h2 className="mb-3 text-3xl font-extrabold text-bark-800">{t('badges')}</h2>
            <div className="wood rounded-3xl px-3 pb-2 pt-4">
              <div className="flex flex-wrap justify-around gap-2">
                {BADGE_ORDER.map((b, i) => {
                  const have = badges.includes(b)
                  return (
                    <motion.div
                      key={b}
                      className="flex w-[4.6rem] flex-col items-center"
                      whileHover={have ? { y: -8, rotate: [0, -6, 6, 0] } : undefined}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3 + i * 0.06, type: 'spring' }}
                    >
                      <div className={`relative ${have ? '' : 'opacity-40 grayscale'}`}>
                        <BadgeIcon size={66} color={BADGES[b].color} />
                        <span className="absolute left-1/2 top-[40%] -translate-x-1/2 -translate-y-1/2 text-xl">{have ? BADGES[b].emoji : '?'}</span>
                      </div>
                      <span className="text-center text-[11px] font-extrabold leading-tight text-cream" style={{ textShadow: '0 2px 0 #2b1a0e' }}>
                        {t(BADGES[b].title)}
                      </span>
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </motion.section>

          {/* ---- Journeys and classes ---- */}
          <motion.section {...card(0.35)} className="parchment rounded-[36px] p-5 md:p-7">
            <h2 className="mb-3 text-3xl font-extrabold text-bark-800">{t('todaysAdventure')}</h2>
            <div className="flex flex-col gap-3">
              {GRADES.map((g) => {
                const nodes = PATHS[g.id].nodes
                const pct = Math.round(((done[g.id] - 1) / (nodes.length - 1)) * 100)
                return (
                  <div key={g.id} className="flex items-center gap-3">
                    <span className="w-24 shrink-0 rounded-full py-1 text-center text-lg font-extrabold text-white" style={{ background: g.color, boxShadow: `0 4px 0 ${g.dark}` }}>
                      {g.label}
                    </span>
                    <div className="flex flex-1 gap-1.5">
                      {nodes.slice(1).map((n, i) => (
                        <span key={n.id} className="h-5 flex-1 rounded-full" style={{ background: i + 1 < done[g.id] ? g.color : '#e8d3b0', boxShadow: i + 1 < done[g.id] ? `0 0 10px ${g.color}` : undefined }} />
                      ))}
                    </div>
                    <span className="w-12 text-right text-lg font-extrabold text-bark-700">{pct}%</span>
                  </div>
                )
              })}
            </div>

            <h3 className="mb-2 mt-5 text-2xl font-extrabold text-bark-800">{t('progressTitle')}</h3>
            <div className="flex flex-col gap-3">
              {classes.map((id, i) => {
                const tch = TEACHERS[id]
                const [c, d] = BAR_COLORS[i % BAR_COLORS.length]
                return (
                  <motion.div key={id} className="flex items-center gap-3" initial={{ x: 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 + i * 0.06 }}>
                    <img src={portrait(id)} alt="" className="h-12 w-12 shrink-0 rounded-full object-cover ring-4" style={{ ['--tw-ring-color' as string]: c }} />
                    <div className="min-w-0 flex-1">
                      <div className="text-base font-extrabold text-bark-800">{t(tch.subject)}</div>
                      <ProgressBar value={subjects[tch.subject] ?? 0} color={c} dark={d} height={22} />
                    </div>
                  </motion.div>
                )
              })}
            </div>

            <button
              onClick={() => {
                if (window.confirm('Clear all saved Zooli progress on this device?')) dispatch({ type: 'reset' })
              }}
              className="mt-6 text-sm font-bold text-bark-500 underline decoration-dotted"
            >
              ↺ Start the collection again
            </button>
          </motion.section>
        </div>
      </div>

      <motion.div className="pointer-events-none absolute bottom-3 right-3 z-20 hidden items-end gap-2 xl:flex" initial={{ x: 300 }} animate={{ x: 0 }} transition={{ delay: 0.6, type: 'spring' }}>
        <div className="mb-8 max-w-[14rem]">
          <SpeechBubble text={t('wellDone', { name })} tail="right" />
        </div>
        <PrincipalOllie mood="happy" size={120} />
      </motion.div>
    </div>
  )
}
