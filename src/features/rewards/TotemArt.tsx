/**
 * The picture the six Bits add up to: ZOOLI's magical tree, carved as a totem.
 *
 * `BITS[].slot` cuts this into a 3 x 2 grid, so a Bit is literally one sixth of
 * this artwork. Change the drawing and the puzzle pieces follow automatically.
 */
export const TOTEM_W = 300
export const TOTEM_H = 200

export function TotemArt({ width = TOTEM_W }: { width?: number }) {
  const h = (width / TOTEM_W) * TOTEM_H
  return (
    <svg width={width} height={h} viewBox={`0 0 ${TOTEM_W} ${TOTEM_H}`} aria-hidden style={{ display: 'block' }}>
      <defs>
        <linearGradient id="tmSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a8" />
          <stop offset="0.55" stopColor="#ffc96b" />
          <stop offset="1" stopColor="#f09b3d" />
        </linearGradient>
        <radialGradient id="tmGlow" cx="50%" cy="38%" r="55%">
          <stop offset="0" stopColor="#fff6c8" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff6c8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tmTrunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8a5a30" />
          <stop offset="0.5" stopColor="#b8803f" />
          <stop offset="1" stopColor="#7a4d26" />
        </linearGradient>
        <linearGradient id="tmLeaf" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8ddc62" />
          <stop offset="1" stopColor="#2f7a2c" />
        </linearGradient>
      </defs>

      {/* Sky and sun halo */}
      <rect width={TOTEM_W} height={TOTEM_H} fill="url(#tmSky)" />
      <circle cx="150" cy="76" r="92" fill="url(#tmGlow)" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => (
        <path key={i} d="M150 76 L156 10 L144 10 Z" fill="#fff6c8" opacity="0.4" transform={`rotate(${i * 30} 150 76)`} />
      ))}

      {/* Canopy */}
      <path d="M150 18 C96 18 62 52 62 88 C62 118 86 138 118 142 L182 142 C214 138 238 118 238 88 C238 52 204 18 150 18 Z" fill="url(#tmLeaf)" stroke="#215c1d" strokeWidth="5" strokeLinejoin="round" />
      <path d="M150 30 C112 30 86 54 84 84 C104 70 126 62 150 62 C174 62 196 70 216 84 C214 54 188 30 150 30 Z" fill="#a9e87d" opacity="0.5" />
      {/* Fruit lights in the canopy */}
      {[[108, 76], [150, 60], [192, 76], [124, 110], [176, 110], [150, 96]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="7.5" fill={['#ff5c75', '#ffd54f', '#33aaf0', '#ff8a3d', '#9b6fd8', '#fff'][i]} stroke="#215c1d" strokeWidth="2.5" />
      ))}

      {/* Trunk with a carved door */}
      <path d="M132 142 L128 190 L172 190 L168 142 Z" fill="url(#tmTrunk)" stroke="#54351b" strokeWidth="5" strokeLinejoin="round" />
      <path d="M150 150 C140 150 136 160 136 172 L136 190 L164 190 L164 172 C164 160 160 150 150 150 Z" fill="#54351b" />
      <circle cx="150" cy="168" r="6" fill="#ffd54f" />

      {/* Roots and grass line */}
      <path d="M128 190 C112 190 104 196 92 198 M172 190 C188 190 196 196 208 198" stroke="#54351b" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect y="194" width={TOTEM_W} height="6" fill="#58b947" />
      {Array.from({ length: 16 }).map((_, i) => (
        <path key={i} d={`M${i * 19 + 6} 194 q3 -9 6 0`} fill="#3e9a36" />
      ))}

      {/* Ollie, perched at the heart of the tree */}
      <g transform="translate(150 108) scale(0.52)">
        <ellipse cx="0" cy="10" rx="30" ry="34" fill="#efe3c6" stroke="#5a4430" strokeWidth="5" />
        <path d="M-26 -16 L-32 -40 L-12 -26 Z M26 -16 L32 -40 L12 -26 Z" fill="#c8ad7e" stroke="#5a4430" strokeWidth="4" strokeLinejoin="round" />
        <circle cx="-12" cy="2" r="11" fill="#fff" stroke="#a7875c" strokeWidth="3" />
        <circle cx="12" cy="2" r="11" fill="#fff" stroke="#a7875c" strokeWidth="3" />
        <circle cx="-12" cy="2" r="5.5" fill="#1b120a" />
        <circle cx="12" cy="2" r="5.5" fill="#1b120a" />
        <path d="M-6 16 L6 16 L0 30 Z" fill="#5d6470" stroke="#2f343c" strokeWidth="3" strokeLinejoin="round" />
      </g>
    </svg>
  )
}
