import type { Key } from '../i18n/strings'
import type { TeacherId } from './teachers'

export type Grade = 'prekg' | 'lkg' | 'ukg'

export type ShapeKind = 'circle' | 'triangle' | 'square' | 'star'

export type Choice =
  | { kind: 'shape'; shape: ShapeKind; color: string }
  | { kind: 'colour'; color: string; emoji: string; name: Key }
  | { kind: 'emoji'; emoji: string; name?: Key }
  | { kind: 'text'; text: string; emoji?: string }

export type QVisual =
  | { kind: 'apples'; n: number }
  | { kind: 'add'; a: number; b: number }
  | { kind: 'sub'; total: number; gone: number }
  | { kind: 'word'; parts: string[]; emoji: string }
  | { kind: 'emoji'; emoji: string }

export type Question = {
  prompt: Key
  promptVar?: Key
  visual?: QVisual
  choices: Choice[]
  answer: number
  hint: Key
}

export type TraceShape = { id: string; label: Key; d: string }

/** The three ZOOLI sample lessons, each a full Introduction -> Reward cycle. */
export type SampleLessonId = 'shapeGarden' | 'letterLanterns' | 'numberNest'

export type Activity =
  | { kind: 'trace'; shapes: TraceShape[] }
  | { kind: 'sample'; lesson: SampleLessonId }
  | { kind: 'quiz'; questions: Question[] }
  | { kind: 'learn'; set: 'colours' | 'letters' | 'numbers' | 'opposites'; title: Key }

export type NodeType = 'start' | 'sample' | 'lesson' | 'quiz' | 'practice' | 'badge'

export type PathNode = {
  id: string
  type: NodeType
  title: Key
  teacher: TeacherId
  activity?: Activity
}

export type BadgeId =
  | 'shapeGarden'
  | 'letterLanterns'
  | 'numberNest'
  | 'shapes'
  | 'letters'
  | 'words'
  | 'earlyBird'
  | 'wingKeeper'
  | 'wonderExplorer'
  | 'totemKeeper'

/** The six collectible Bits. See data/rewards.ts for what each one looks like. */
export type BitId = 'leaf' | 'sun' | 'lantern' | 'feather' | 'egg' | 'nut'

// Trace paths live in a 400×400 box.
const T = {
  standing: { id: 'standing', label: 'traceStanding', d: 'M200 60 L200 340' },
  sleeping: { id: 'sleeping', label: 'traceSleeping', d: 'M60 200 L340 200' },
  slanting: { id: 'slanting', label: 'traceSlanting', d: 'M90 330 L310 70' },
  circle: { id: 'circle', label: 'traceCircle', d: 'M200 70 A130 130 0 1 1 199.9 70' },
  triangle: { id: 'triangle', label: 'traceTriangle', d: 'M200 65 L335 320 L65 320 Z' },
  square: { id: 'square', label: 'traceSquare', d: 'M80 80 L320 80 L320 320 L80 320 Z' },
  letterA: { id: 'letterA', label: 'traceLetterA', d: 'M90 340 L200 60 L310 340 M140 230 L260 230' },
} satisfies Record<string, TraceShape>

/** Reusable trace shapes, shared by the path nodes and the sample lessons. */
export const TRACES = T

const SH = (shape: ShapeKind, color: string): Choice => ({ kind: 'shape', shape, color })

export const PATHS: Record<Grade, { badge: BadgeId; teacher: TeacherId; nodes: PathNode[] }> = {
  prekg: {
    badge: 'shapes',
    teacher: 'fox',
    nodes: [
      { id: 'p0', type: 'start', title: 'start', teacher: 'ollie' },
      { id: 'p-garden', type: 'sample', title: 'lessonShapeGarden', teacher: 'fox', activity: { kind: 'sample', lesson: 'shapeGarden' } },
      { id: 'p1', type: 'lesson', title: 'traceStanding', teacher: 'ollie', activity: { kind: 'trace', shapes: [T.standing] } },
      { id: 'p2', type: 'lesson', title: 'traceSleeping', teacher: 'ollie', activity: { kind: 'trace', shapes: [T.sleeping] } },
      {
        id: 'p3', type: 'quiz', title: 'quiz', teacher: 'fox',
        activity: {
          kind: 'quiz',
          questions: [
            { prompt: 'whichIs', promptVar: 'triangle', choices: [SH('circle', '#33aaf0'), SH('triangle', '#ff8a3d'), SH('square', '#58b947')], answer: 1, hint: 'hintTriangle' },
            { prompt: 'whichIs', promptVar: 'circle', choices: [SH('square', '#9b6fd8'), SH('star', '#ffc21a'), SH('circle', '#ff5c75'), SH('triangle', '#33aaf0')], answer: 2, hint: 'hintCircle' },
            { prompt: 'whichIs', promptVar: 'square', choices: [SH('square', '#58b947'), SH('triangle', '#ff5c75'), SH('circle', '#ffc21a')], answer: 0, hint: 'hintSquare' },
          ],
        },
      },
      { id: 'p4', type: 'lesson', title: 'learnColours', teacher: 'flamingo', activity: { kind: 'learn', set: 'colours', title: 'learnColours' } },
      { id: 'p5', type: 'practice', title: 'practice', teacher: 'ollie', activity: { kind: 'trace', shapes: [T.slanting, T.circle, T.triangle] } },
      {
        id: 'p6', type: 'quiz', title: 'quiz', teacher: 'flamingo',
        activity: {
          kind: 'quiz',
          questions: [
            { prompt: 'whichColour', promptVar: 'red', choices: [{ kind: 'colour', color: '#33aaf0', emoji: '🐳', name: 'blue' }, { kind: 'colour', color: '#ff4d5e', emoji: '🍎', name: 'red' }, { kind: 'colour', color: '#ffd54f', emoji: '🌻', name: 'yellow' }], answer: 1, hint: 'hintColour' },
            { prompt: 'whichColour', promptVar: 'yellow', choices: [{ kind: 'colour', color: '#58b947', emoji: '🐸', name: 'green' }, { kind: 'colour', color: '#ff4d5e', emoji: '🍓', name: 'red' }, { kind: 'colour', color: '#ffd54f', emoji: '☀️', name: 'yellow' }], answer: 2, hint: 'hintColour' },
          ],
        },
      },
      { id: 'p7', type: 'badge', title: 'badgeShapes', teacher: 'ollie' },
    ],
  },
  lkg: {
    badge: 'letters',
    teacher: 'dolphin',
    nodes: [
      { id: 'l0', type: 'start', title: 'start', teacher: 'ollie' },
      { id: 'l-lanterns', type: 'sample', title: 'lessonLetterLanterns', teacher: 'dolphin', activity: { kind: 'sample', lesson: 'letterLanterns' } },
      { id: 'l1', type: 'lesson', title: 'learnLetters', teacher: 'dolphin', activity: { kind: 'learn', set: 'letters', title: 'learnLetters' } },
      {
        id: 'l2', type: 'quiz', title: 'quiz', teacher: 'dolphin',
        activity: {
          kind: 'quiz',
          questions: [
            { prompt: 'letterStart', visual: { kind: 'emoji', emoji: '🍎' }, choices: [{ kind: 'text', text: 'B' }, { kind: 'text', text: 'A' }, { kind: 'text', text: 'C' }], answer: 1, hint: 'hintLetter' },
          ],
        },
      },
      {
        id: 'l3', type: 'quiz', title: 'quiz', teacher: 'fox',
        activity: {
          kind: 'quiz',
          questions: [
            { prompt: 'countApples', visual: { kind: 'apples', n: 3 }, choices: [{ kind: 'text', text: '2' }, { kind: 'text', text: '5' }, { kind: 'text', text: '3' }], answer: 2, hint: 'hintCount' },
            { prompt: 'whichIs', promptVar: 'elephant', choices: [{ kind: 'emoji', emoji: '🐒' }, { kind: 'emoji', emoji: '🐘', name: 'elephant' }, { kind: 'emoji', emoji: '🦒' }, { kind: 'emoji', emoji: '🐢' }], answer: 1, hint: 'hintAnimal' },
          ],
        },
      },
      { id: 'l4', type: 'lesson', title: 'learnNumbers', teacher: 'fox', activity: { kind: 'learn', set: 'numbers', title: 'learnNumbers' } },
      { id: 'l5', type: 'practice', title: 'practice', teacher: 'dolphin', activity: { kind: 'trace', shapes: [T.letterA] } },
      {
        id: 'l6', type: 'quiz', title: 'quiz', teacher: 'fox',
        activity: {
          kind: 'quiz',
          questions: [
            { prompt: 'countApples', visual: { kind: 'apples', n: 5 }, choices: [{ kind: 'text', text: '4' }, { kind: 'text', text: '5' }, { kind: 'text', text: '6' }], answer: 1, hint: 'hintCount' },
          ],
        },
      },
      { id: 'l7', type: 'badge', title: 'badgeLetters', teacher: 'ollie' },
    ],
  },
  ukg: {
    badge: 'words',
    teacher: 'dolphin',
    nodes: [
      { id: 'u0', type: 'start', title: 'start', teacher: 'ollie' },
      { id: 'u-nest', type: 'sample', title: 'lessonNumberNest', teacher: 'fox', activity: { kind: 'sample', lesson: 'numberNest' } },
      { id: 'u1', type: 'lesson', title: 'learnOpposites', teacher: 'dolphin', activity: { kind: 'learn', set: 'opposites', title: 'learnOpposites' } },
      {
        id: 'u2', type: 'quiz', title: 'quiz', teacher: 'dolphin',
        activity: {
          kind: 'quiz',
          questions: [
            { prompt: 'oppositeBig', visual: { kind: 'emoji', emoji: '🐘' }, choices: [{ kind: 'text', text: 'small', emoji: '🐜' }, { kind: 'text', text: 'tall', emoji: '🦒' }, { kind: 'text', text: 'happy', emoji: '😊' }], answer: 0, hint: 'hintOpposite' },
          ],
        },
      },
      {
        id: 'u3', type: 'quiz', title: 'quiz', teacher: 'fox',
        activity: {
          kind: 'quiz',
          questions: [
            { prompt: 'addQ', visual: { kind: 'add', a: 2, b: 3 }, choices: [{ kind: 'text', text: '4' }, { kind: 'text', text: '5' }, { kind: 'text', text: '6' }], answer: 1, hint: 'hintAdd' },
            { prompt: 'subQ', visual: { kind: 'sub', total: 5, gone: 2 }, choices: [{ kind: 'text', text: '3' }, { kind: 'text', text: '2' }, { kind: 'text', text: '7' }], answer: 0, hint: 'hintSub' },
          ],
        },
      },
      {
        id: 'u4', type: 'practice', title: 'practice', teacher: 'dolphin',
        activity: {
          kind: 'quiz',
          questions: [
            { prompt: 'rhymeCat', visual: { kind: 'emoji', emoji: '🐱' }, choices: [{ kind: 'text', text: 'dog', emoji: '🐶' }, { kind: 'text', text: 'hat', emoji: '🎩' }, { kind: 'text', text: 'sun', emoji: '☀️' }], answer: 1, hint: 'hintRhyme' },
            { prompt: 'missingLetter', visual: { kind: 'word', parts: ['C', '_', 'T'], emoji: '🐱' }, choices: [{ kind: 'text', text: 'O' }, { kind: 'text', text: 'A' }, { kind: 'text', text: 'U' }], answer: 1, hint: 'hintMissing' },
          ],
        },
      },
      {
        id: 'u5', type: 'quiz', title: 'quiz', teacher: 'fox',
        activity: {
          kind: 'quiz',
          questions: [
            { prompt: 'addQ', visual: { kind: 'add', a: 4, b: 1 }, choices: [{ kind: 'text', text: '5' }, { kind: 'text', text: '3' }, { kind: 'text', text: '6' }], answer: 0, hint: 'hintAdd' },
          ],
        },
      },
      { id: 'u6', type: 'badge', title: 'badgeWords', teacher: 'ollie' },
    ],
  },
}

export const GRADES: { id: Grade; label: string; world: Key; age: Key; color: string; dark: string; icon: 'sprout' | 'bloom' | 'tree' }[] = [
  { id: 'prekg', label: 'PRE-KG', world: 'worldSprout', age: 'ageSprout', color: '#58b947', dark: '#2f7a2c', icon: 'sprout' },
  { id: 'lkg', label: 'LKG', world: 'worldBloom', age: 'ageBloom', color: '#ff8a3d', dark: '#c4531a', icon: 'bloom' },
  { id: 'ukg', label: 'UKG', world: 'worldTreetop', age: 'ageTreetop', color: '#33aaf0', dark: '#1a6fa8', icon: 'tree' },
]
