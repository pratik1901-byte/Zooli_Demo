import type { Key } from '../i18n/strings'
import { normalizeSpeech } from './stt'

type T = (k: Key) => string

/**
 * Demo answer bank for "Ask Ollie". Matches the child's words in English *and* the chosen language.
 * In the product this is where the AI tutor call would go; the UI contract stays the same.
 */
export function answerFor(question: string, t: T): Key {
  const q = normalizeSpeech(question)
  const has = (...words: string[]) => words.some((w) => w && q.includes(normalizeSpeech(w)))
  if (has('triangle', t('triangle'))) return 'ansTriangle'
  if (has('circle', 'round', t('circle'))) return 'ansCircle'
  if (has('square', t('square'))) return 'ansSquare'
  if (has('elephant', t('elephant'))) return 'ansElephant'
  if (has('colour', 'color', 'red', 'blue', 'yellow', 'green', t('red'), t('blue'), t('yellow'), t('green'), t('learnColours'))) return 'ansColour'
  return 'ansFallback'
}

const NUMBER_WORDS: string[][] = [
  [],
  ['one', 'एक', 'ஒன்று', 'ఒకటి', 'ಒಂದು', '१', '௧', '౧', '೧'],
  ['two', 'दो', 'दोन', 'இரண்டு', 'రెండు', 'ಎರಡು', '२', '௨', '౨', '೨'],
  ['three', 'तीन', 'மூன்று', 'మూడు', 'ಮೂರು', '३', '௩', '౩', '೩'],
  ['four', 'चार', 'நான்கு', 'నాలుగు', 'ನಾಲ್ಕು', '४', '௪', '౪', '೪'],
  ['five', 'पांच', 'पाँच', 'पाच', 'ஐந்து', 'ఐదు', 'ಐದು', '५', '௫', '౫', '೫'],
  ['six', 'छह', 'सहा', 'ஆறு', 'ఆరు', 'ಆರು', '६', '௬', '౬', '೬'],
  ['seven', 'सात', 'ஏழு', 'ఏడు', 'ಏಳು', '७', '௭', '౭', '೭'],
]

/** Words a child might say for a quiz choice. */
export function spokenForms(text: string, extra: string[] = []): string[] {
  const forms = [text, ...extra]
  const n = Number(text)
  if (Number.isInteger(n) && NUMBER_WORDS[n]) forms.push(...NUMBER_WORDS[n])
  return forms.filter(Boolean).map(normalizeSpeech)
}

/** Index of the choice the transcript names, or -1. Whole-word match first, then substring. */
export function matchChoice(transcript: string, choices: string[][]): number {
  const q = normalizeSpeech(transcript)
  const words = new Set(q.split(' '))
  for (let i = 0; i < choices.length; i++) if (choices[i].some((f) => words.has(f))) return i
  for (let i = 0; i < choices.length; i++) if (choices[i].some((f) => f.length > 1 && q.includes(f))) return i
  return -1
}
