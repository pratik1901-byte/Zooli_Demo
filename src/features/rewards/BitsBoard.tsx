import { motion } from 'framer-motion'
import { BitIcon, TotemIcon } from '../../components/Icons'
import type { BitId } from '../../data/lessons'
import { BITS, TOTAL_BITS } from '../../data/rewards'
import { useStore } from '../../state/store'
import { TOTEM_H, TOTEM_W, TotemArt } from './TotemArt'

/**
 * One Bit shown as its slice of the Totem picture, inside a puzzle-piece frame.
 * A Bit that has not been earned shows a quiet silhouette instead.
 */
export function BitPiece({ id, size = 96, held }: { id: BitId; size?: number; held: boolean }) {
  const bit = BITS.find((b) => b.id === id)!
  const artW = size * 3
  const pieceH = (artW / TOTEM_W) * TOTEM_H / 2
  return (
    <div
      className="relative overflow-hidden"
      style={{
        width: size,
        height: pieceH,
        borderRadius: 14,
        border: `4px solid ${held ? bit.color : 'rgba(255,255,255,0.5)'}`,
        boxShadow: held ? `0 5px 0 ${bit.color}, 0 0 20px 4px ${bit.color}66` : 'inset 0 4px 12px rgba(0,0,0,0.25)',
        background: held ? '#ffe9a8' : 'rgba(255,255,255,0.18)',
      }}
    >
      <div
        style={{
          position: 'absolute',
          left: -bit.slot.col * size,
          top: -bit.slot.row * pieceH,
          filter: held ? undefined : 'grayscale(1) brightness(1.6) opacity(0.28)',
        }}
      >
        <TotemArt width={artW} />
      </div>
      {!held && (
        <span className="absolute inset-0 grid place-items-center text-3xl opacity-70" aria-hidden>
          ❓
        </span>
      )}
      {/* The Bit's own emblem, so each piece is recognisable on its own. */}
      <span className="absolute bottom-0.5 right-1 text-lg drop-shadow" aria-hidden>
        {held ? bit.emoji : ''}
      </span>
    </div>
  )
}

/**
 * The Bits shelf: six slots, a clear "n of 6" count, and the Totem at the end.
 * Shown on My Treasures and on the learning path.
 */
export function BitsBoard({ compact = false }: { compact?: boolean }) {
  const { t, bits, totem } = useStore()
  const size = compact ? 62 : 92

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-2">
        <BitIcon size={compact ? 26 : 34} />
        <span className={`font-extrabold text-bark-800 ${compact ? 'text-lg' : 'text-2xl'}`}>
          {t('bits')} · {t('bitsCollected', { n: bits.length, total: TOTAL_BITS })}
        </span>
      </div>

      {/* 3 x 2, exactly as the Totem is cut. */}
      <div className="grid grid-cols-3 gap-1.5">
        {BITS.map((b, i) => (
          <motion.div
            key={b.id}
            initial={{ scale: 0, rotate: -12 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.1 + i * 0.07, type: 'spring', stiffness: 240, damping: 16 }}
            title={t(b.label)}
          >
            <BitPiece id={b.id} size={size} held={bits.includes(b.id)} />
          </motion.div>
        ))}
      </div>

      {/* The Totem, locked until all six are in. */}
      <div className="flex items-center gap-3 rounded-3xl bg-white/70 px-4 py-2">
        <motion.div animate={totem ? { rotate: [0, -6, 6, 0], scale: [1, 1.1, 1] } : {}} transition={{ duration: 2.4, repeat: Infinity }}>
          <TotemIcon size={compact ? 36 : 48} dim={!totem} />
        </motion.div>
        <div className="leading-tight">
          <div className={`font-extrabold text-bark-800 ${compact ? 'text-base' : 'text-xl'}`}>{t('totem')}</div>
          <div className={`font-bold text-bark-600 ${compact ? 'text-xs' : 'text-sm'}`}>{totem ? t('totemComplete') : t('totemLocked')}</div>
        </div>
      </div>
    </div>
  )
}
