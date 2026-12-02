import type { Lang } from '../i18n/strings'

export type SttProvider = 'sarvam'

export type SttLanguageConfig = {
  provider: SttProvider
  /** BCP-47 code sent to the provider. */
  languageCode: string
  model: string
}

/**
 * Language → speech-to-text configuration.
 * Shared by the browser (to pick a language) and the server proxy (to validate and call the provider).
 * Swap a provider or model per language here without touching UI code.
 */
export const STT_CONFIG: Record<Lang, SttLanguageConfig> = {
  en: { provider: 'sarvam', languageCode: 'en-IN', model: 'saaras:v4' },
  hi: { provider: 'sarvam', languageCode: 'hi-IN', model: 'saaras:v4' },
  ta: { provider: 'sarvam', languageCode: 'ta-IN', model: 'saaras:v4' },
  te: { provider: 'sarvam', languageCode: 'te-IN', model: 'saaras:v4' },
  kn: { provider: 'sarvam', languageCode: 'kn-IN', model: 'saaras:v4' },
  mr: { provider: 'sarvam', languageCode: 'mr-IN', model: 'saaras:v4' },
}

export const STT_MAX_SECONDS = 25
