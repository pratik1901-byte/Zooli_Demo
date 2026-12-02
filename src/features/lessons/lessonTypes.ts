import type { BadgeId, BitId, Grade, SampleLessonId } from '../../data/lessons'
import type { TeacherId } from '../../data/teachers'
import type { Key } from '../../i18n/strings'

/**
 * Every ZOOLI sample lesson walks the same six-step learning cycle.
 * Introduction -> Learn -> Interact -> Practice -> Quiz -> Reward
 */
export type Stage = 'intro' | 'learn' | 'interact' | 'practice' | 'quiz' | 'reward'

export const STAGES: Stage[] = ['intro', 'learn', 'interact', 'practice', 'quiz', 'reward']

export const STAGE_LABEL: Record<Stage, Key> = {
  intro: 'stageIntro',
  learn: 'stageLearn',
  interact: 'stageInteract',
  practice: 'stagePractice',
  quiz: 'stageQuiz',
  reward: 'stageReward',
}

export const STAGE_EMOJI: Record<Stage, string> = {
  intro: '👋',
  learn: '📖',
  interact: '✋',
  practice: '🎯',
  quiz: '❓',
  reward: '🎁',
}

export type SampleLessonMeta = {
  id: SampleLessonId
  grade: Grade
  /** The path node this lesson sits on. */
  nodeId: string
  title: Key
  intro: Key
  /** Three short learning objectives, shown as pictures on the intro card. */
  objectives: { emoji: string; label: Key }[]
  teacher: TeacherId
  badge: BadgeId
  /** The Bit this lesson hands over, once the quiz threshold is met. */
  bit: BitId
  accent: string
  accentDark: string
}

export const SAMPLE_LESSONS: Record<SampleLessonId, SampleLessonMeta> = {
  shapeGarden: {
    id: 'shapeGarden',
    grade: 'prekg',
    nodeId: 'p-garden',
    title: 'lessonShapeGarden',
    intro: 'sgIntro',
    objectives: [
      { emoji: '🟡', label: 'circle' },
      { emoji: '🟥', label: 'square' },
      { emoji: '🔺', label: 'triangle' },
    ],
    teacher: 'fox',
    badge: 'shapeGarden',
    bit: 'leaf',
    accent: '#58b947',
    accentDark: '#2f7a2c',
  },
  letterLanterns: {
    id: 'letterLanterns',
    grade: 'lkg',
    nodeId: 'l-lanterns',
    title: 'lessonLetterLanterns',
    intro: 'llIntro',
    objectives: [
      { emoji: '🅰️', label: 'bigLetters' },
      { emoji: '🔡', label: 'smallLetters' },
      { emoji: '🍎', label: 'wApple' },
    ],
    teacher: 'dolphin',
    badge: 'letterLanterns',
    bit: 'lantern',
    accent: '#ff8a3d',
    accentDark: '#c4531a',
  },
  numberNest: {
    id: 'numberNest',
    grade: 'ukg',
    nodeId: 'u-nest',
    title: 'lessonNumberNest',
    intro: 'nnIntro',
    objectives: [
      { emoji: '🥚', label: 'countApples' },
      { emoji: '➕', label: 'addQ' },
      { emoji: '🔢', label: 'nnPattern' },
    ],
    teacher: 'fox',
    badge: 'numberNest',
    bit: 'egg',
    accent: '#33aaf0',
    accentDark: '#1a6fa8',
  },
}

/** How the child did, used to decide whether the Bit is earned. */
export type LessonResult = {
  /** No wrong taps anywhere in the lesson. */
  perfect: boolean
  /** Quiz questions answered right on the very first try. */
  quizFirstTry: number
  quizTotal: number
}
