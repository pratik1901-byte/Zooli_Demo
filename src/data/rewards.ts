/**
 * ZOOLI's reward vocabulary lives here. Nothing else in the app invents reward names.
 *
 *   Wings  — consecutive days of learning (the streak)
 *   Zings  — the collectible currency
 *   Sparks — earned by finishing lessons, quizzes and activities
 *   Badges — special achievements
 *   Bits   — six collectible puzzle pieces, one per designated milestone
 *   Totem  — the finished collectible, assembled from all six Bits
 *
 * To change what an activity pays out, edit AWARD below. To change which
 * activity hands out a Bit, edit BITS[].source.
 */
import type { Key } from '../i18n/strings'
import type { BadgeId, BitId, Grade } from './lessons'

// ---------------------------------------------------------------- Badges

export const BADGES: Record<BadgeId, { title: Key; emoji: string; color: string }> = {
  shapeGarden: { title: 'badgeShapeGarden', emoji: '🌼', color: '#58b947' },
  letterLanterns: { title: 'badgeLetterLanterns', emoji: '🏮', color: '#ff8a3d' },
  numberNest: { title: 'badgeNumberNest', emoji: '🪺', color: '#33aaf0' },
  shapes: { title: 'badgeShapes', emoji: '🔺', color: '#ff8a3d' },
  letters: { title: 'badgeLetters', emoji: '🅰️', color: '#33aaf0' },
  words: { title: 'badgeWords', emoji: '🪄', color: '#9b6fd8' },
  earlyBird: { title: 'badgeEarlyBird', emoji: '🐦', color: '#58b947' },
  wingKeeper: { title: 'badgeWingKeeper', emoji: '🪶', color: '#ff5c75' },
  wonderExplorer: { title: 'badgeWonderExplorer', emoji: '🔭', color: '#9b6fd8' },
  totemKeeper: { title: 'badgeTotemKeeper', emoji: '🗿', color: '#ffc21a' },
}

/** Shown on the Badges shelf in this order. */
export const BADGE_ORDER: BadgeId[] = [
  'shapeGarden',
  'letterLanterns',
  'numberNest',
  'shapes',
  'letters',
  'words',
  'wingKeeper',
  'wonderExplorer',
  'earlyBird',
  'totemKeeper',
]

// ---------------------------------------------------------------- Bits

export type BitDef = {
  id: BitId
  label: Key
  emoji: string
  color: string
  /** The one activity that hands this Bit over. */
  source: { grade: Grade; nodeId: string }
  /** Slot in the 3 x 2 Totem picture. */
  slot: { col: 0 | 1 | 2; row: 0 | 1 }
  /** Where the piece flies in from during the Totem assembly. */
  enter: { x: number; y: number }
}

/**
 * Exactly six Bits. Each grade gives two: one for its signature sample lesson,
 * one for finishing that grade's journey. A Bit is never awarded twice — the
 * store checks `bits.includes(id)` before adding it.
 */
export const BITS: BitDef[] = [
  { id: 'leaf', label: 'bitLeaf', emoji: '🍃', color: '#58b947', source: { grade: 'prekg', nodeId: 'p-garden' }, slot: { col: 0, row: 0 }, enter: { x: -260, y: -200 } },
  { id: 'sun', label: 'bitSun', emoji: '☀️', color: '#ffc21a', source: { grade: 'prekg', nodeId: 'p7' }, slot: { col: 1, row: 0 }, enter: { x: 0, y: -300 } },
  { id: 'lantern', label: 'bitLantern', emoji: '🏮', color: '#ff8a3d', source: { grade: 'lkg', nodeId: 'l-lanterns' }, slot: { col: 2, row: 0 }, enter: { x: 260, y: -200 } },
  { id: 'feather', label: 'bitFeather', emoji: '🪶', color: '#9b6fd8', source: { grade: 'lkg', nodeId: 'l7' }, slot: { col: 0, row: 1 }, enter: { x: -280, y: 180 } },
  { id: 'egg', label: 'bitEgg', emoji: '🥚', color: '#33aaf0', source: { grade: 'ukg', nodeId: 'u-nest' }, slot: { col: 1, row: 1 }, enter: { x: 0, y: 300 } },
  { id: 'nut', label: 'bitNut', emoji: '🌰', color: '#e2445c', source: { grade: 'ukg', nodeId: 'u6' }, slot: { col: 2, row: 1 }, enter: { x: 280, y: 180 } },
]

export const TOTAL_BITS = BITS.length

export const BIT_BY_ID: Record<BitId, BitDef> = Object.fromEntries(BITS.map((b) => [b.id, b])) as Record<BitId, BitDef>

/** The Bit a path node hands over, if any. */
export function bitForNode(grade: Grade, nodeId: string): BitDef | undefined {
  return BITS.find((b) => b.source.grade === grade && b.source.nodeId === nodeId)
}

// ---------------------------------------------------------------- Amounts

/**
 * Every payout in one table. Sparks and Zings only — no other currency,
 * and nothing here can be bought or exchanged for money.
 */
export const AWARD = {
  /** One correct quiz answer. */
  quizAnswer: { sparks: 1, zings: 2 },
  /** Finishing a stop on the learning path. */
  lesson: { sparks: 10, zings: 20 },
  /** Finishing a stop with no wrong answers at all. */
  lessonPerfect: { sparks: 15, zings: 30 },
  /** Finishing a grade's journey (the treasure-chest stop). */
  journey: { sparks: 25, zings: 60 },
  /** Finishing one stage of a sample lesson. */
  stage: { sparks: 2, zings: 4 },
  /** Finishing the daily Wonder Flight. */
  wonderFlight: { sparks: 8, zings: 15 },
  /** Landing a Bit. */
  bit: { sparks: 5, zings: 25 },
  /** Assembling the Totem. */
  totem: { sparks: 50, zings: 150 },
} as const

/**
 * Share of quiz questions a child must get right on the first try to earn the
 * Bit attached to a lesson. Below it the lesson still completes and still pays
 * Sparks — the Bit simply waits, and Ollie invites them to try the quiz again.
 */
export const BIT_QUIZ_THRESHOLD = 0.6

/** Default Wonder Flight time limit, in seconds. Parents can change it. */
export const WONDER_DEFAULT_SECONDS = 5 * 60
export const WONDER_MIN_SECONDS = 60
export const WONDER_MAX_SECONDS = 15 * 60
