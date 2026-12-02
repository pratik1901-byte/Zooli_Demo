import type { Key, Lang } from '../../i18n/strings'

/**
 * Ollie's Wonder Flight — the daily discovery quest.
 *
 * This is deliberately separate from the academic learning path: it never
 * gates a lesson, it has no streak of its own to protect, and it is over in a
 * few minutes. One curated quest is shown per day and that is all there is —
 * no feed, no "just one more", no way to keep scrolling.
 *
 * ## Adding a quest
 * Append to `QUESTS` below. Keep the wonder to one or two short sentences and
 * give each quest exactly two or three questions.
 *
 * ## Translating a quest
 * Every text field is a `Loc`: `{ en: '...' }` is the minimum, and any of
 * `hi`, `ta`, `te`, `kn`, `mr` may be added alongside it. Missing languages
 * fall back to English, so a partly translated quest still works.
 */

/** A string with English as the fallback and any other language optional. */
export type Loc = { en: string } & Partial<Record<Lang, string>>

export function loc(lang: Lang, v: Loc): string {
  return v[lang] ?? v.en
}

export type QuestTopic = 'topicNature' | 'topicAnimals' | 'topicSpace' | 'topicScience' | 'topicArt' | 'topicHabits' | 'topicObjects' | 'topicEnvironment' | 'topicFacts'

export type QuestQuestion = {
  ask: Loc
  options: { label: Loc; emoji: string }[]
  answer: number
  /** The friendly "because…" shown after the right answer. */
  why: Loc
}

export type Quest = {
  id: string
  topic: QuestTopic & Key
  emoji: string
  color: string
  dark: string
  title: Loc
  /** The wonder itself: one or two short sentences. */
  wonder: Loc
  questions: QuestQuestion[]
}

export const QUESTS: Quest[] = [
  {
    id: 'moon',
    topic: 'topicSpace',
    emoji: '🌙',
    color: '#9b6fd8',
    dark: '#6a3fa0',
    title: { en: 'The Moon changes shape' },
    wonder: { en: 'The Moon looks different every night. It is always round — we just see sunlight on a different part of it.' },
    questions: [
      {
        ask: { en: 'What makes the Moon bright?' },
        options: [
          { label: { en: 'The Sun' }, emoji: '☀️' },
          { label: { en: 'A lamp' }, emoji: '💡' },
          { label: { en: 'Fire' }, emoji: '🔥' },
        ],
        answer: 0,
        why: { en: 'Sunlight bounces off the Moon and reaches our eyes!' },
      },
      {
        ask: { en: 'Which shape is a full Moon?' },
        options: [
          { label: { en: 'Round' }, emoji: '⚪' },
          { label: { en: 'Square' }, emoji: '🟥' },
          { label: { en: 'Triangle' }, emoji: '🔺' },
        ],
        answer: 0,
        why: { en: 'A full Moon is a big bright circle.' },
      },
    ],
  },
  {
    id: 'bees',
    topic: 'topicAnimals',
    emoji: '🐝',
    color: '#ffc21a',
    dark: '#c67c00',
    title: { en: 'Bees dance to talk' },
    wonder: { en: 'When a bee finds flowers, it wiggles in a little dance to tell the other bees where to fly.' },
    questions: [
      {
        ask: { en: 'What do bees collect from flowers?' },
        options: [
          { label: { en: 'Nectar' }, emoji: '🌸' },
          { label: { en: 'Stones' }, emoji: '🪨' },
          { label: { en: 'Leaves' }, emoji: '🍃' },
        ],
        answer: 0,
        why: { en: 'Bees turn sweet nectar into honey.' },
      },
      {
        ask: { en: 'How does a bee tell its friends where flowers are?' },
        options: [
          { label: { en: 'It dances' }, emoji: '💃' },
          { label: { en: 'It writes' }, emoji: '✏️' },
          { label: { en: 'It whistles' }, emoji: '🎶' },
        ],
        answer: 0,
        why: { en: 'The wiggle dance points the way to the flowers!' },
      },
    ],
  },
  {
    id: 'rainbow',
    topic: 'topicScience',
    emoji: '🌈',
    color: '#33aaf0',
    dark: '#1a6fa8',
    title: { en: 'Rainbows are made of water' },
    wonder: { en: 'Sunlight shining through tiny raindrops splits into many colours. That is a rainbow!' },
    questions: [
      {
        ask: { en: 'What do you need for a rainbow?' },
        options: [
          { label: { en: 'Sun and rain' }, emoji: '🌦️' },
          { label: { en: 'Snow' }, emoji: '❄️' },
          { label: { en: 'Wind' }, emoji: '🌬️' },
        ],
        answer: 0,
        why: { en: 'Sunlight plus raindrops makes the colours appear.' },
      },
      {
        ask: { en: 'Which of these is a rainbow colour?' },
        options: [
          { label: { en: 'Red' }, emoji: '🍎' },
          { label: { en: 'Nothing' }, emoji: '⬜' },
          { label: { en: 'Clear' }, emoji: '🫧' },
        ],
        answer: 0,
        why: { en: 'Red, orange, yellow, green, blue — all of them!' },
      },
    ],
  },
  {
    id: 'trees',
    topic: 'topicNature',
    emoji: '🌳',
    color: '#58b947',
    dark: '#2f7a2c',
    title: { en: 'Trees drink with their roots' },
    wonder: { en: 'A tree pulls water up from the soil through its roots, all the way to the highest leaf.' },
    questions: [
      {
        ask: { en: 'Which part of a tree drinks water?' },
        options: [
          { label: { en: 'Roots' }, emoji: '🪴' },
          { label: { en: 'Leaves' }, emoji: '🍃' },
          { label: { en: 'Bark' }, emoji: '🪵' },
        ],
        answer: 0,
        why: { en: 'Roots sip water from the soil, like a straw.' },
      },
      {
        ask: { en: 'What do leaves give us?' },
        options: [
          { label: { en: 'Fresh air' }, emoji: '💨' },
          { label: { en: 'Rocks' }, emoji: '🪨' },
          { label: { en: 'Rain' }, emoji: '🌧️' },
        ],
        answer: 0,
        why: { en: 'Leaves make the oxygen we breathe. Thank you, trees!' },
      },
    ],
  },
  {
    id: 'handwash',
    topic: 'topicHabits',
    emoji: '🧼',
    color: '#3cc8f0',
    dark: '#0f5b9e',
    title: { en: 'Bubbles chase germs away' },
    wonder: { en: 'Soap bubbles grab germs off your hands so the water can wash them away. Twenty seconds is just right.' },
    questions: [
      {
        ask: { en: 'When should you wash your hands?' },
        options: [
          { label: { en: 'Before eating' }, emoji: '🍽️' },
          { label: { en: 'Never' }, emoji: '🚫' },
          { label: { en: 'Only on Sunday' }, emoji: '📅' },
        ],
        answer: 0,
        why: { en: 'Before food and after play — that keeps you healthy.' },
      },
      {
        ask: { en: 'What helps soap work?' },
        options: [
          { label: { en: 'Rubbing and water' }, emoji: '💧' },
          { label: { en: 'Sand' }, emoji: '🏖️' },
          { label: { en: 'Shouting' }, emoji: '📣' },
        ],
        answer: 0,
        why: { en: 'Rub all over, then rinse with water.' },
      },
    ],
  },
  {
    id: 'octopus',
    topic: 'topicAnimals',
    emoji: '🐙',
    color: '#e2445c',
    dark: '#8f1f33',
    title: { en: 'An octopus has three hearts' },
    wonder: { en: 'An octopus has eight arms, three hearts and blue blood. It can change colour to hide!' },
    questions: [
      {
        ask: { en: 'How many arms does an octopus have?' },
        options: [
          { label: { en: 'Two' }, emoji: '✌️' },
          { label: { en: 'Eight' }, emoji: '🐙' },
          { label: { en: 'Four' }, emoji: '🖖' },
        ],
        answer: 1,
        why: { en: 'Eight arms — "octo" means eight!' },
      },
      {
        ask: { en: 'How does an octopus hide?' },
        options: [
          { label: { en: 'Changes colour' }, emoji: '🎨' },
          { label: { en: 'Flies away' }, emoji: '🛫' },
          { label: { en: 'Digs a hole' }, emoji: '⛏️' },
        ],
        answer: 0,
        why: { en: 'It matches the rocks and sand around it.' },
      },
    ],
  },
  {
    id: 'colours',
    topic: 'topicArt',
    emoji: '🎨',
    color: '#ff8a3d',
    dark: '#c4531a',
    title: { en: 'Two colours make a new one' },
    wonder: { en: 'Mix blue and yellow and you get green. Mix red and yellow and you get orange!' },
    questions: [
      {
        ask: { en: 'Blue + yellow = ?' },
        options: [
          { label: { en: 'Green' }, emoji: '🟢' },
          { label: { en: 'Pink' }, emoji: '🩷' },
          { label: { en: 'Black' }, emoji: '⚫' },
        ],
        answer: 0,
        why: { en: 'Blue and yellow make leafy green.' },
      },
      {
        ask: { en: 'Red + yellow = ?' },
        options: [
          { label: { en: 'Orange' }, emoji: '🟠' },
          { label: { en: 'Blue' }, emoji: '🔵' },
          { label: { en: 'White' }, emoji: '⚪' },
        ],
        answer: 0,
        why: { en: 'Red and yellow make sunset orange.' },
      },
    ],
  },
  {
    id: 'water',
    topic: 'topicEnvironment',
    emoji: '💧',
    color: '#1c8fd6',
    dark: '#0f5b9e',
    title: { en: 'Water goes round and round' },
    wonder: { en: 'Water rises into clouds, falls as rain, and flows back to the sea. The same water, again and again.' },
    questions: [
      {
        ask: { en: 'What falls from clouds?' },
        options: [
          { label: { en: 'Rain' }, emoji: '🌧️' },
          { label: { en: 'Sand' }, emoji: '🏖️' },
          { label: { en: 'Leaves' }, emoji: '🍂' },
        ],
        answer: 0,
        why: { en: 'Clouds get heavy with water and it rains.' },
      },
      {
        ask: { en: 'How can we save water?' },
        options: [
          { label: { en: 'Close the tap' }, emoji: '🚰' },
          { label: { en: 'Leave it running' }, emoji: '💦' },
          { label: { en: 'Pour it out' }, emoji: '🪣' },
        ],
        answer: 0,
        why: { en: 'Turning the tap off saves water for everyone.' },
      },
    ],
  },
  {
    id: 'magnet',
    topic: 'topicScience',
    emoji: '🧲',
    color: '#9b6fd8',
    dark: '#6a3fa0',
    title: { en: 'Magnets pull without touching' },
    wonder: { en: 'A magnet can pull metal towards it from a little distance away, with nothing in between.' },
    questions: [
      {
        ask: { en: 'What sticks to a magnet?' },
        options: [
          { label: { en: 'A metal pin' }, emoji: '📌' },
          { label: { en: 'Paper' }, emoji: '📄' },
          { label: { en: 'Water' }, emoji: '💧' },
        ],
        answer: 0,
        why: { en: 'Magnets pull on metals like iron and steel.' },
      },
      {
        ask: { en: 'Can a magnet pull through the air?' },
        options: [
          { label: { en: 'Yes' }, emoji: '✅' },
          { label: { en: 'No' }, emoji: '❌' },
          { label: { en: 'Only at night' }, emoji: '🌙' },
        ],
        answer: 0,
        why: { en: 'It does not even need to touch!' },
      },
    ],
  },
  {
    id: 'spoon',
    topic: 'topicObjects',
    emoji: '🥄',
    color: '#ffc21a',
    dark: '#c67c00',
    title: { en: 'A spoon is a tiny mirror' },
    wonder: { en: 'Look into the back of a shiny spoon — you appear upside down! Curved metal bends the light.' },
    questions: [
      {
        ask: { en: 'What do we use a spoon for?' },
        options: [
          { label: { en: 'Eating' }, emoji: '🍲' },
          { label: { en: 'Writing' }, emoji: '✏️' },
          { label: { en: 'Sleeping' }, emoji: '🛏️' },
        ],
        answer: 0,
        why: { en: 'A spoon scoops up soup and rice.' },
      },
      {
        ask: { en: 'What can you see in a shiny spoon?' },
        options: [
          { label: { en: 'Your face' }, emoji: '🙂' },
          { label: { en: 'A story' }, emoji: '📖' },
          { label: { en: 'Nothing' }, emoji: '⬜' },
        ],
        answer: 0,
        why: { en: 'Your reflection — sometimes upside down!' },
      },
    ],
  },
  {
    id: 'butterfly',
    topic: 'topicNature',
    emoji: '🦋',
    color: '#ff5c75',
    dark: '#b8324a',
    title: { en: 'A caterpillar becomes a butterfly' },
    wonder: { en: 'A caterpillar wraps itself up, rests a while, and comes out with wings.' },
    questions: [
      {
        ask: { en: 'What does a caterpillar turn into?' },
        options: [
          { label: { en: 'A butterfly' }, emoji: '🦋' },
          { label: { en: 'A fish' }, emoji: '🐟' },
          { label: { en: 'A stone' }, emoji: '🪨' },
        ],
        answer: 0,
        why: { en: 'It grows wings and flies away!' },
      },
      {
        ask: { en: 'What do caterpillars love to eat?' },
        options: [
          { label: { en: 'Leaves' }, emoji: '🍃' },
          { label: { en: 'Bread' }, emoji: '🍞' },
          { label: { en: 'Metal' }, emoji: '🔧' },
        ],
        answer: 0,
        why: { en: 'Munch, munch — leaves all day long.' },
      },
    ],
  },
  {
    id: 'elephant',
    topic: 'topicFacts',
    emoji: '🐘',
    color: '#7a5130',
    dark: '#4a2e17',
    title: { en: 'An elephant greets with its trunk' },
    wonder: { en: 'An elephant uses its trunk to smell, drink, wash and say hello to friends.' },
    questions: [
      {
        ask: { en: 'What does an elephant use its trunk for?' },
        options: [
          { label: { en: 'Drinking water' }, emoji: '💧' },
          { label: { en: 'Flying' }, emoji: '🛫' },
          { label: { en: 'Reading' }, emoji: '📖' },
        ],
        answer: 0,
        why: { en: 'It sucks up water and sprays it into its mouth.' },
      },
      {
        ask: { en: 'Are elephants big or small?' },
        options: [
          { label: { en: 'Big' }, emoji: '🐘' },
          { label: { en: 'Small' }, emoji: '🐜' },
          { label: { en: 'Tiny' }, emoji: '🦠' },
        ],
        answer: 0,
        why: { en: 'The biggest animal that walks on land!' },
      },
    ],
  },
]

/**
 * The one quest for a given day. The same `YYYY-MM-DD` always gives the same
 * quest, so a reload never reshuffles it and every child sees the same wonder.
 */
export function questForDay(day: string): Quest {
  let h = 0
  for (let i = 0; i < day.length; i++) h = (h * 31 + day.charCodeAt(i)) & 0x7fffffff
  return QUESTS[h % QUESTS.length]
}
