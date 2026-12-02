import { motion, type HTMLMotionProps } from 'framer-motion'
import { sfx } from '../lib/sound'

type Props = HTMLMotionProps<'button'> & {
  color?: string
  dark?: string
  size?: 'md' | 'lg' | 'xl'
  wiggle?: boolean
}

const SIZES = {
  md: 'px-6 py-2.5 text-xl rounded-2xl',
  lg: 'px-9 py-3.5 text-2xl md:text-3xl rounded-3xl',
  xl: 'px-12 py-5 text-3xl md:text-4xl rounded-[28px]',
}

/** Chunky candy-style button that squashes when pressed. */
export function GameButton({ color = '#58b947', dark = '#2f7a2c', size = 'lg', wiggle, className = '', children, onClick, disabled, ...rest }: Props) {
  return (
    <motion.button
      whileHover={disabled ? undefined : { scale: 1.05, y: -2 }}
      whileTap={disabled ? undefined : { scale: 0.94, y: 4 }}
      animate={wiggle && !disabled ? { rotate: [0, -2, 2, -1, 0], scale: [1, 1.04, 1] } : undefined}
      transition={wiggle ? { duration: 1.2, repeat: Infinity, repeatDelay: 1.2 } : { type: 'spring', stiffness: 400, damping: 15 }}
      onClick={(e) => {
        if (disabled) return
        sfx.tap()
        onClick?.(e)
      }}
      disabled={disabled}
      className={`shine-sweep relative font-extrabold tracking-wide text-white ${SIZES[size]} ${disabled ? 'opacity-50 grayscale' : ''} ${className}`}
      style={{
        background: `linear-gradient(180deg, ${color} 0%, ${color} 55%, ${dark} 140%)`,
        boxShadow: `inset 0 4px 0 rgba(255,255,255,0.45), inset 0 -4px 0 rgba(0,0,0,0.12), 0 7px 0 ${dark}, 0 14px 22px rgba(0,0,0,0.28)`,
        textShadow: `0 2px 0 ${dark}`,
        border: '3px solid rgba(255,255,255,0.65)',
      }}
      {...rest}
    >
      {children}
    </motion.button>
  )
}

export function RoundButton({
  onClick,
  label,
  children,
  color = '#fff8ea',
  className = '',
}: {
  onClick: () => void
  label: string
  children: React.ReactNode
  color?: string
  className?: string
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.9 }}
      onClick={() => {
        sfx.tap()
        onClick()
      }}
      aria-label={label}
      title={label}
      className={`grid h-14 w-14 place-items-center rounded-full text-bark-800 md:h-16 md:w-16 ${className}`}
      style={{ background: color, boxShadow: 'inset 0 3px 0 rgba(255,255,255,0.7), 0 5px 0 #7a5130, 0 10px 16px rgba(0,0,0,0.25)', border: '3px solid #fff' }}
    >
      {children}
    </motion.button>
  )
}
