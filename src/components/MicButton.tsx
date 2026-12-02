import { AnimatePresence, motion } from 'framer-motion'
import type { SttStatus } from '../lib/stt'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'

function MicGlyph({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <rect x="22" y="6" width="20" height="34" rx="10" fill="#fff" stroke="#3d2614" strokeWidth="3.5" />
      <path d="M22 18 H30 M22 26 H30" stroke="#3d2614" strokeWidth="3" strokeLinecap="round" opacity="0.4" />
      <path d="M14 30 A18 18 0 0 0 50 30" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M32 48 V58 M22 58 H42" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

/** Big friendly mic: glows and shows a live waveform while recording. */
export function MicButton({
  status,
  level,
  onPress,
  size = 84,
  label,
  showLabel = true,
}: {
  status: SttStatus
  level: number
  onPress: () => void
  size?: number
  label?: string
  showLabel?: boolean
}) {
  const { t } = useStore()
  const rec = status === 'recording'
  const busy = status === 'processing'
  const text = rec ? t('listeningNow') : busy ? t('transcribing') : status === 'error' ? t('tryAgain') : (label ?? t('tapToSpeak'))
  const bars = 9

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative grid place-items-center" style={{ width: size * 1.9, height: size * 1.35 }}>
        {/* Waveform */}
        <AnimatePresence>
          {rec && (
            <motion.div className="absolute inset-0 flex items-center justify-between px-0.5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {[0, 1].map((side) => (
                <div key={side} className={`flex items-center gap-[3px] ${side ? 'flex-row' : 'flex-row-reverse'}`}>
                  {Array.from({ length: bars / 2 + 0.5 }).map((_, i) => {
                    const wobble = 0.35 + 0.65 * Math.abs(Math.sin(Date.now() / 140 + i * 1.3 + side))
                    const h = 8 + level * size * 0.7 * wobble * (1 - i * 0.12)
                    return <span key={i} className="w-[5px] rounded-full bg-gradient-to-b from-sun-400 to-berry-500" style={{ height: h, transition: 'height 80ms' }} />
                  })}
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
        {/* Glow rings */}
        {rec &&
          [0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="pointer-events-none absolute rounded-full"
              style={{ width: size, height: size, border: '5px solid #ff8fb1' }}
              animate={{ scale: [1, 1.7 + level], opacity: [0.8, 0] }}
              transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.45 }}
            />
          ))}
        <motion.button
          type="button"
          aria-label={text}
          onClick={() => {
            sfx.pop()
            onPress()
          }}
          disabled={busy}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.9 }}
          animate={rec ? { scale: 1 + level * 0.25 } : busy ? { rotate: [0, 8, -8, 0] } : { scale: [1, 1.05, 1] }}
          transition={rec ? { duration: 0.08 } : busy ? { duration: 0.8, repeat: Infinity } : { duration: 2, repeat: Infinity }}
          className="relative grid place-items-center rounded-full"
          style={{
            width: size,
            height: size,
            background: rec ? 'radial-gradient(circle at 35% 30%, #ffb3c7, #e2445c)' : 'radial-gradient(circle at 35% 30%, #ffe27a, #ff8a3d)',
            border: '5px solid #fff',
            boxShadow: rec ? '0 6px 0 #8f1f33, 0 0 40px 12px rgba(255,92,117,0.6)' : '0 6px 0 #c4531a, 0 12px 20px rgba(0,0,0,0.3)',
          }}
        >
          {busy ? (
            <motion.span className="text-4xl" animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}>
              ✨
            </motion.span>
          ) : (
            <MicGlyph size={size * 0.52} />
          )}
        </motion.button>
      </div>
      {showLabel && (
        <motion.span key={text} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="rounded-full bg-white/90 px-4 py-0.5 text-lg font-extrabold text-bark-800 shadow-chunky">
          🎤 {text}
        </motion.span>
      )}
    </div>
  )
}
