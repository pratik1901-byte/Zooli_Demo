import { useSyncExternalStore } from 'react'

/**
 * Principal Ollie's state machine bus.
 * Microphone events temporarily override whatever mood the current screen asked for,
 * so Ollie listens while the mic is open and thinks while we transcribe.
 * The same events can later drive a Rive state machine's inputs one-to-one.
 */
export type OllieEvent =
  | 'stt:start' // mic opened
  | 'stt:processing' // audio sent for transcription
  | 'stt:result' // transcript received
  | 'stt:error'
  | 'stt:cancel'

export type SpeechMood = 'listening' | 'thinking' | 'happy' | 'encouraging' | null

let current: SpeechMood = null
let timer: number | undefined
const subs = new Set<() => void>()

function set(m: SpeechMood, ttlMs?: number) {
  window.clearTimeout(timer)
  current = m
  subs.forEach((f) => f())
  if (ttlMs) timer = window.setTimeout(() => set(null), ttlMs)
}

export const ollieBus = {
  emit(e: OllieEvent) {
    switch (e) {
      case 'stt:start':
        return set('listening')
      case 'stt:processing':
        return set('thinking')
      case 'stt:result':
        return set('happy', 1800)
      case 'stt:error':
        return set('encouraging', 2400)
      case 'stt:cancel':
        return set(null)
    }
  },
  get: () => current,
  subscribe(f: () => void) {
    subs.add(f)
    return () => subs.delete(f)
  },
}

export function useSpeechMood() {
  return useSyncExternalStore(ollieBus.subscribe, ollieBus.get, ollieBus.get)
}
