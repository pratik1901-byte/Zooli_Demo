import { motion, useAnimationControls } from 'framer-motion'
import type { PathNode } from '../data/lessons'
import { portrait } from '../data/teachers'
import { useStore } from '../state/store'
import { BitIcon, CheckIcon, LockIcon, NodeGlyph, SparkIcon } from './Icons'
import { bitForNode } from '../data/rewards'

export type NodeState = 'done' | 'current' | 'locked'

const COLORS: Record<PathNode['type'], [string, string]> = {
  start: ['#58b947', '#2f7a2c'],
  sample: ['#9b6fd8', '#6a3fa0'],
  lesson: ['#33aaf0', '#1a6fa8'],
  quiz: ['#ff8a3d', '#c4531a'],
  practice: ['#ff5c75', '#b8324a'],
  badge: ['#ffc21a', '#c67c00'],
}

export const nodeSize = (type: PathNode['type']) => (type === 'badge' ? 118 : type === 'sample' ? 112 : type === 'start' ? 84 : 98)

export function LessonNode({ node, state, onOpen, onLocked, childInitial, hidePin }: { node: PathNode; state: NodeState; onOpen: () => void; onLocked: () => void; childInitial: string; hidePin?: boolean }) {
  const { t, grade, bits } = useStore()
  // Stops that still have a Bit to give wear it, so the goal is visible on the map.
  const bit = bitForNode(grade, node.id)
  const bitPending = bit && !bits.includes(bit.id)
  const controls = useAnimationControls()
  const [c, dark] = state === 'locked' ? ['#b9b1a3', '#857c6e'] : COLORS[node.type]
  const size = nodeSize(node.type)
  const label = node.type === 'start' ? t('start') : node.type === 'badge' ? t(node.title) : t(node.title)

  return (
    <div className="relative flex flex-col items-center" style={{ width: size }}>
      {/* "You are here" pin */}
      {state === 'current' && !hidePin && (
        <div className="absolute left-1/2 z-20 -translate-x-1/2" style={{ bottom: size + 58 }}>
        <motion.div className="flex cursor-pointer flex-col items-center" onClick={onOpen} animate={{ y: [0, -10, 0] }} transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}>
          <div className="rounded-2xl bg-white px-4 py-1 text-xl font-extrabold text-berry-600 shadow-chunky" style={{ border: '3px solid #ff5c75' }}>
            {t('play')}
          </div>
          <div className="-mt-0.5 h-0 w-0 border-x-[10px] border-t-[12px] border-x-transparent border-t-berry-500" />
          <div className="mt-1 grid h-12 w-12 place-items-center rounded-full bg-gradient-to-b from-sun-400 to-sun-600 text-2xl font-extrabold text-white ring-4 ring-white" style={{ boxShadow: '0 4px 0 #8a5a00' }}>
            {childInitial}
          </div>
        </motion.div>
        </div>
      )}

      {/* Done: mini stars above */}
      {state === 'done' && node.type !== 'start' && (
        <div className="absolute -top-7 left-1/2 flex -translate-x-1/2 gap-0.5">
          {[0, 1, 2].map((i) => (
            <span key={i} style={{ transform: `translateY(${i === 1 ? -6 : 0}px)` }}>
              <SparkIcon size={26} />
            </span>
          ))}
        </div>
      )}

      <motion.button
        animate={controls}
        whileHover={state !== 'locked' ? { scale: 1.08, y: -4 } : undefined}
        whileTap={state !== 'locked' ? { scale: 0.92, y: 4 } : undefined}
        onClick={() => {
          if (state === 'locked') {
            void controls.start({ x: [0, -8, 8, -5, 5, 0], transition: { duration: 0.45 } })
            onLocked()
          } else onOpen()
        }}
        aria-label={label}
        className="relative grid place-items-center rounded-full"
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle at 35% 28%, rgba(255,255,255,0.6) 0%, ${c} 38%, ${dark} 100%)`,
          border: `6px solid ${state === 'done' ? '#ffd54f' : '#fff'}`,
          boxShadow: `0 9px 0 ${dark}, 0 16px 22px rgba(0,0,0,0.3)${state === 'done' ? ', 0 0 28px 8px rgba(255,213,79,0.75)' : ''}`,
        }}
      >
        {/* Current: pulsing rings */}
        {state === 'current' &&
          [0, 1].map((i) => (
            <motion.span
              key={i}
              className="pointer-events-none absolute rounded-full"
              style={{ inset: -6, border: `6px solid ${c}` }}
              animate={{ scale: [1, 1.55], opacity: [0.85, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.8, ease: 'easeOut' }}
            />
          ))}
        {state === 'current' && (
          <motion.span className="pointer-events-none absolute inset-0 rounded-full" animate={{ boxShadow: ['0 0 0 0 rgba(255,255,255,0)', '0 0 40px 14px rgba(255,255,255,0.75)', '0 0 0 0 rgba(255,255,255,0)'] }} transition={{ duration: 1.6, repeat: Infinity }} />
        )}

        <motion.div animate={state === 'current' ? { scale: [1, 1.12, 1], rotate: [0, -6, 6, 0] } : {}} transition={{ duration: 1.6, repeat: Infinity }} className={state === 'locked' ? 'opacity-60' : ''}>
          {state === 'locked' ? <LockIcon size={size * 0.46} /> : <NodeGlyph type={node.type} size={size * 0.5} />}
        </motion.div>

        {state === 'done' && node.type !== 'start' && (
          <span className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-full bg-leaf-500 ring-4 ring-white">
            <CheckIcon size={20} />
          </span>
        )}

        {bit && (
          <motion.span
            className="absolute -right-3 -top-3 grid h-11 w-11 place-items-center rounded-full ring-[3px] ring-white"
            style={{ background: bitPending ? bit.color : '#9aa092', boxShadow: '0 3px 0 rgba(0,0,0,0.25)' }}
            animate={bitPending && state !== 'locked' ? { scale: [1, 1.14, 1], rotate: [0, -8, 8, 0] } : { scale: 1 }}
            transition={{ duration: 2, repeat: Infinity }}
            title={t(bit.label)}
          >
            {bitPending ? <BitIcon size={26} color={bit.color} /> : <CheckIcon size={18} />}
          </motion.span>
        )}

        {/* Teacher mini avatar */}
        {node.type !== 'start' && node.type !== 'badge' && (
          <img
            src={portrait(node.teacher)}
            alt=""
            className={`absolute -left-5 -top-2 h-11 w-11 rounded-full object-cover ring-[3px] ring-white ${state === 'locked' ? 'grayscale' : ''}`}
            style={{ boxShadow: '0 3px 0 rgba(0,0,0,0.25)' }}
          />
        )}
      </motion.button>

      <div
        className={`mt-4 whitespace-nowrap rounded-full px-3 py-0.5 text-base font-extrabold md:text-lg ${state === 'locked' ? 'bg-white/50 text-bark-600' : 'bg-white text-bark-800'}`}
        style={{ boxShadow: '0 3px 0 rgba(0,0,0,0.18)' }}
      >
        {label}
      </div>
    </div>
  )
}
