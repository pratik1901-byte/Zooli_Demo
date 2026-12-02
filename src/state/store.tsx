import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react'
import { translate, LANGS, type Key, type Lang } from '../i18n/strings'
import { PATHS, type BadgeId, type BitId, type Grade } from '../data/lessons'
import { AWARD, TOTAL_BITS, WONDER_DEFAULT_SECONDS, WONDER_MAX_SECONDS, WONDER_MIN_SECONDS } from '../data/rewards'
import { TEACHERS, type TeacherId } from '../data/teachers'
import { setSoundEnabled } from '../lib/sound'
import { clearSave, daysBetween, loadLegacyLang, loadSave, today, writeSave } from '../lib/persist'

export type Screen = 'intro' | 'world' | 'path' | 'activity' | 'treasure' | 'wonder'

/** How the intro video went. `pending` means it has not been shown yet. */
export type IntroState = 'pending' | 'playing' | 'done' | 'unavailable'

/**
 * One celebration's worth of rewards, in ZOOLI vocabulary.
 * Sparks and Zings are the only currencies; a Badge and a Bit are optional extras.
 */
export type RewardEvent = {
  sparks: number
  zings: number
  badge?: BadgeId
  bit?: BitId
  perfect: boolean
}

type State = {
  screen: Screen
  lang: Lang
  name: string
  grade: Grade
  teacher: TeacherId
  intro: IntroState

  // ---- ZOOLI rewards ----
  /** Sparks: earned by finishing lessons, quizzes and activities. */
  sparks: number
  /** Zings: the collectible currency. Never bought, never redeemed. */
  zings: number
  /** Wings: consecutive days of learning. */
  wings: number
  /** The last day the child learned something, as `YYYY-MM-DD`. */
  lastLearnedOn: string | null
  /** Badges: special achievements, each earned once. */
  badges: BadgeId[]
  /** Bits: the six collectible pieces. Never duplicated. */
  bits: BitId[]
  /** True once all six Bits have been assembled into the Totem. */
  totem: boolean
  /** Set while the six-Bit assembly animation should play. */
  totemAssembling: boolean

  /** How many stops on each grade's path are complete (the start flag counts as one). */
  done: Record<Grade, number>
  subjects: Partial<Record<Key, number>>
  activeNode: string | null
  reward: RewardEvent | null

  // ---- Ollie's Wonder Flight (daily side quest) ----
  /** The day the child last finished a Wonder Flight. */
  questDoneOn: string | null
  /** Time limit for one Wonder Flight, in seconds. Parents can change it. */
  questSeconds: number

  sound: boolean
  /** The guided tour of the world has been given once. */
  tourSeen: boolean
}

/** A brand-new explorer starts with nothing earned — every reward below is real. */
const initial: State = {
  screen: 'intro',
  lang: 'en',
  name: '',
  grade: 'prekg',
  teacher: 'fox',
  intro: 'pending',
  sparks: 0,
  zings: 0,
  wings: 0,
  lastLearnedOn: null,
  badges: [],
  bits: [],
  totem: false,
  totemAssembling: false,
  done: { prekg: 1, lkg: 1, ukg: 1 },
  subjects: {},
  activeNode: null,
  reward: null,
  questDoneOn: null,
  questSeconds: WONDER_DEFAULT_SECONDS,
  sound: true,
  tourSeen: false,
}

/**
 * The slice of state that survives a refresh. Screen, reward and the intro are
 * deliberately not saved: the introduction video opens every launch, so it is
 * always re-checked and re-played rather than remembered.
 */
const SAVED_KEYS = [
  'lang',
  'name',
  'grade',
  'teacher',
  'sparks',
  'zings',
  'wings',
  'lastLearnedOn',
  'badges',
  'bits',
  'totem',
  'done',
  'subjects',
  'questDoneOn',
  'questSeconds',
  'sound',
  'tourSeen',
] as const satisfies readonly (keyof State)[]

type Action =
  | { type: 'go'; screen: Screen }
  | { type: 'lang'; lang: Lang }
  | { type: 'name'; name: string }
  | { type: 'grade'; grade: Grade }
  | { type: 'teacher'; teacher: TeacherId }
  | { type: 'intro'; intro: IntroState }
  | { type: 'open'; node: string }
  | { type: 'earn'; sparks?: number; zings?: number }
  | { type: 'complete'; node: string; reward: RewardEvent }
  | { type: 'dismissReward' }
  | { type: 'collectBit'; bit: BitId }
  | { type: 'totemBuilt' }
  | { type: 'badge'; badge: BadgeId }
  | { type: 'wonderComplete' }
  | { type: 'questSeconds'; seconds: number }
  | { type: 'toggleSound' }
  | { type: 'tourSeen' }
  | { type: 'reset' }

/** Add a Badge only if it is new. */
function withBadge(badges: BadgeId[], badge?: BadgeId) {
  return badge && !badges.includes(badge) ? [...badges, badge] : badges
}

/**
 * Grow the Wings streak for a day of learning.
 * Same day: nothing changes. Next day: one more Wing. A gap: start again at one.
 * Wings are never taken away as a punishment — a missed day simply starts a fresh streak.
 */
function growWings(s: State): Pick<State, 'wings' | 'lastLearnedOn' | 'badges'> {
  const day = today()
  if (s.lastLearnedOn === day) return { wings: s.wings, lastLearnedOn: day, badges: s.badges }
  const gap = s.lastLearnedOn ? daysBetween(s.lastLearnedOn, day) : NaN
  const wings = gap === 1 ? s.wings + 1 : 1
  let badges = s.badges
  if (wings >= 3) badges = withBadge(badges, 'wingKeeper')
  return { wings, lastLearnedOn: day, badges }
}

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'go':
      return { ...s, screen: a.screen }
    case 'lang':
      return { ...s, lang: a.lang }
    case 'name':
      return { ...s, name: a.name }
    case 'grade':
      return { ...s, grade: a.grade }
    case 'teacher':
      return { ...s, teacher: a.teacher }
    case 'intro':
      return { ...s, intro: a.intro }
    case 'open':
      return { ...s, activeNode: a.node, screen: 'activity' }
    case 'earn':
      return { ...s, sparks: s.sparks + (a.sparks ?? 0), zings: s.zings + (a.zings ?? 0) }
    case 'complete': {
      const nodes = PATHS[s.grade].nodes
      const idx = nodes.findIndex((n) => n.id === a.node)
      const done = Math.max(s.done[s.grade], idx + 1)
      const subjectKey = TEACHERS[s.teacher].subject
      let badges = withBadge(s.badges, a.reward.badge)
      // The very first completed stop earns the Early Bird badge.
      if (!s.lastLearnedOn) badges = withBadge(badges, 'earlyBird')
      return {
        ...s,
        ...growWings({ ...s, badges }),
        done: { ...s.done, [s.grade]: done },
        // Sparks and Zings are added by the reward sequence once they fly into the HUD.
        subjects: { ...s.subjects, [subjectKey]: Math.min(100, (s.subjects[subjectKey] ?? 0) + 8) },
        reward: a.reward,
      }
    }
    case 'dismissReward':
      return { ...s, reward: null, activeNode: null, screen: 'path' }
    case 'collectBit': {
      // A Bit is never handed out twice, even if the activity is replayed.
      if (s.bits.includes(a.bit)) return s
      const bits = [...s.bits, a.bit]
      return { ...s, bits, totemAssembling: bits.length >= TOTAL_BITS && !s.totem }
    }
    case 'totemBuilt':
      if (s.totem) return { ...s, totemAssembling: false }
      return {
        ...s,
        totem: true,
        totemAssembling: false,
        sparks: s.sparks + AWARD.totem.sparks,
        zings: s.zings + AWARD.totem.zings,
        badges: withBadge(s.badges, 'totemKeeper'),
      }
    case 'badge':
      return { ...s, badges: withBadge(s.badges, a.badge) }
    case 'wonderComplete': {
      const day = today()
      if (s.questDoneOn === day) return s
      return {
        ...s,
        ...growWings(s),
        questDoneOn: day,
        sparks: s.sparks + AWARD.wonderFlight.sparks,
        zings: s.zings + AWARD.wonderFlight.zings,
        badges: withBadge(s.badges, 'wonderExplorer'),
      }
    }
    case 'questSeconds':
      return { ...s, questSeconds: Math.max(WONDER_MIN_SECONDS, Math.min(WONDER_MAX_SECONDS, Math.round(a.seconds))) }
    case 'toggleSound':
      return { ...s, sound: !s.sound }
    case 'tourSeen':
      return { ...s, tourSeen: true }
    case 'reset':
      clearSave()
      return { ...initial, lang: s.lang, sound: s.sound, intro: 'done' }
  }
}

/** Merge a saved game into the fresh state, ignoring anything that looks wrong. */
function hydrate(base: State): State {
  const saved = loadSave<State>()
  if (!saved) {
    // Older builds only remembered the language. Carry that over.
    const lang = loadLegacyLang() as Lang | null
    if (lang && LANGS.some((l) => l.id === lang)) return { ...base, lang }
    return base
  }
  const s: State = { ...base }
  if (saved.lang && LANGS.some((l) => l.id === saved.lang)) s.lang = saved.lang
  if (typeof saved.name === 'string') s.name = saved.name
  if (saved.grade && saved.grade in PATHS) s.grade = saved.grade
  if (saved.teacher && saved.teacher in TEACHERS) s.teacher = saved.teacher
  // `intro` is not restored: every launch opens with the video (see SAVED_KEYS).
  for (const k of ['sparks', 'zings', 'wings'] as const) {
    const v = saved[k]
    if (typeof v === 'number' && Number.isFinite(v)) s[k] = Math.max(0, Math.round(v))
  }
  if (typeof saved.lastLearnedOn === 'string') s.lastLearnedOn = saved.lastLearnedOn
  if (Array.isArray(saved.badges)) s.badges = saved.badges.filter((b): b is BadgeId => typeof b === 'string')
  if (Array.isArray(saved.bits)) s.bits = [...new Set(saved.bits.filter((b): b is BitId => typeof b === 'string'))].slice(0, TOTAL_BITS)
  s.totem = saved.totem === true
  if (saved.done && typeof saved.done === 'object') {
    for (const g of Object.keys(s.done) as Grade[]) {
      const v = saved.done[g]
      if (typeof v === 'number' && v >= 1) s.done[g] = Math.min(PATHS[g].nodes.length, Math.round(v))
    }
  }
  if (saved.subjects && typeof saved.subjects === 'object') s.subjects = saved.subjects
  if (typeof saved.questDoneOn === 'string') s.questDoneOn = saved.questDoneOn
  if (typeof saved.questSeconds === 'number') s.questSeconds = Math.max(WONDER_MIN_SECONDS, Math.min(WONDER_MAX_SECONDS, saved.questSeconds))
  if (typeof saved.sound === 'boolean') s.sound = saved.sound
  if (typeof saved.tourSeen === 'boolean') s.tourSeen = saved.tourSeen
  // A child who already has all six Bits but no Totem gets the assembly on their next visit.
  s.totemAssembling = s.bits.length >= TOTAL_BITS && !s.totem
  return s
}

type Ctx = State & {
  dispatch: React.Dispatch<Action>
  t: (key: Key, vars?: Record<string, string | number>) => string
  /** True when today's Wonder Flight has already been completed. */
  questDoneToday: boolean
  /** True when this Bit is already in the collection. */
  hasBit: (bit: BitId) => boolean
}

const StoreCtx = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial, hydrate)

  // Everything the child earns is written straight back to local storage.
  useEffect(() => {
    const slice: Record<string, unknown> = {}
    for (const k of SAVED_KEYS) slice[k] = state[k]
    writeSave(slice)
  }, [state])

  useEffect(() => {
    document.documentElement.lang = state.lang
  }, [state.lang])

  useEffect(() => setSoundEnabled(state.sound), [state.sound])

  const t = useCallback((key: Key, vars?: Record<string, string | number>) => translate(state.lang, key, vars), [state.lang])
  const hasBit = useCallback((bit: BitId) => state.bits.includes(bit), [state.bits])

  const value = useMemo(
    () => ({ ...state, dispatch, t, hasBit, questDoneToday: state.questDoneOn === today() }),
    [state, t, hasBit],
  )
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const c = useContext(StoreCtx)
  if (!c) throw new Error('useStore outside provider')
  return c
}
