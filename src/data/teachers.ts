import type { Key, Lang } from '../i18n/strings'

export type TeacherId =
  | 'ollie' | 'dolphin' | 'fox' | 'deer' | 'flamingo' | 'turtle' | 'lion'
  | 'peacock' | 'macaw' | 'parakeet' | 'swan'

export type Teacher = {
  id: TeacherId
  name: string
  subject: Key
  color: string
  /** Icon shown on the class sign. */
  emblem: string
}

export const portrait = (id: TeacherId) => `/assets/portraits/${id}.webp`
export const scene = (id: TeacherId) => `/assets/scenes/${id}.webp`

export const TEACHERS: Record<TeacherId, Teacher> = {
  ollie: { id: 'ollie', name: 'Principal Ollie', subject: 'general', color: '#2f4fa8', emblem: '🦉' },
  dolphin: { id: 'dolphin', name: 'Mr. Splash', subject: 'english', color: '#1c8fd6', emblem: 'ABC' },
  fox: { id: 'fox', name: 'Professor Finn', subject: 'maths', color: '#e8692c', emblem: '123' },
  deer: { id: 'deer', name: 'Ms. Hiran', subject: 'hindi', color: '#d9921a', emblem: 'अ' },
  flamingo: { id: 'flamingo', name: 'Ms. Rosie', subject: 'art', color: '#e85a8a', emblem: '🎨' },
  turtle: { id: 'turtle', name: 'Mr. Shelby', subject: 'general', color: '#4c8a3a', emblem: '🌍' },
  lion: { id: 'lion', name: 'Sir Leo', subject: 'values', color: '#c78a1e', emblem: '💛' },
  peacock: { id: 'peacock', name: 'Mayil Sir', subject: 'tamil', color: '#1f5fbf', emblem: 'அ' },
  macaw: { id: 'macaw', name: 'Chiluka Garu', subject: 'telugu', color: '#2f63c9', emblem: 'అ' },
  parakeet: { id: 'parakeet', name: 'Gini Guru', subject: 'kannada', color: '#2e8b3e', emblem: 'ಅ' },
  swan: { id: 'swan', name: 'Prof. Hamsa', subject: 'marathi', color: '#b88a2a', emblem: 'म' },
}

/** The regional-language classroom follows the chosen language. */
const REGIONAL: Partial<Record<Lang, TeacherId>> = { ta: 'peacock', te: 'macaw', kn: 'parakeet', mr: 'swan' }

export function worldClasses(lang: Lang): TeacherId[] {
  return ['dolphin', 'fox', 'deer', 'flamingo', 'turtle', REGIONAL[lang] ?? 'lion']
}
