import { motion } from 'framer-motion'

/** A juicy vine-and-honey progress bar with leaves, shine and a glowing tip. */
export function ProgressBar({
  value,
  color = '#58b947',
  dark = '#2f7a2c',
  height = 28,
  showLabel = true,
  className = '',
}: {
  value: number
  color?: string
  dark?: string
  height?: number
  showLabel?: boolean
  className?: string
}) {
  const pct = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div className={`relative ${className}`}>
      <div
        className="relative w-full overflow-hidden rounded-full"
        style={{ height, background: 'linear-gradient(180deg,#5a3a1f,#7a5130)', boxShadow: 'inset 0 4px 6px rgba(0,0,0,0.45), 0 3px 0 rgba(255,255,255,0.4)', border: '3px solid #3d2614' }}
      >
        <motion.div
          className="relative h-full rounded-full"
          initial={false}
          animate={{ width: `${Math.max(pct, 6)}%` }}
          transition={{ type: 'spring', stiffness: 60, damping: 14 }}
          style={{
            background: `repeating-linear-gradient(-45deg, rgba(255,255,255,0.18) 0 10px, rgba(255,255,255,0) 10px 20px), linear-gradient(180deg, ${color}, ${dark})`,
            boxShadow: 'inset 0 4px 0 rgba(255,255,255,0.45)',
          }}
        >
          <motion.div
            className="absolute inset-0"
            style={{ backgroundSize: '40px 40px', backgroundImage: 'repeating-linear-gradient(-45deg, rgba(255,255,255,0.18) 0 10px, transparent 10px 20px)' }}
            animate={{ backgroundPositionX: ['0px', '40px'] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
          />
          <div className="absolute right-0 top-1/2 h-[140%] w-[22px] -translate-y-1/2 translate-x-1/2 rounded-full bg-white/80 blur-[6px]" />
        </motion.div>
      </div>
      {showLabel && (
        <span className="absolute inset-0 grid place-items-center text-sm font-extrabold text-white md:text-base" style={{ textShadow: '0 2px 0 #3d2614' }}>
          {pct}%
        </span>
      )}
    </div>
  )
}
