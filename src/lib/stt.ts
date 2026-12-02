import { useCallback, useEffect, useRef, useState } from 'react'
import { STT_CONFIG, STT_MAX_SECONDS } from '../config/stt'
import type { Lang } from '../i18n/strings'
import { music } from './music'
import { ollieBus } from './ollie'

/** Convert any recorded audio blob to 16 kHz mono 16-bit WAV (universally accepted by STT providers). */
async function toWav16k(blob: Blob): Promise<Blob> {
  const ab = await blob.arrayBuffer()
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  const ctx = new AC()
  const decoded = await ctx.decodeAudioData(ab)
  void ctx.close()
  const rate = 16000
  const off = new OfflineAudioContext(1, Math.ceil(decoded.duration * rate), rate)
  const src = off.createBufferSource()
  src.buffer = decoded
  src.connect(off.destination)
  src.start()
  const rendered = await off.startRendering()
  const pcm = rendered.getChannelData(0)
  const buf = new ArrayBuffer(44 + pcm.length * 2)
  const v = new DataView(buf)
  const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  w(0, 'RIFF')
  v.setUint32(4, 36 + pcm.length * 2, true)
  w(8, 'WAVE')
  w(12, 'fmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 1, true)
  v.setUint32(24, rate, true)
  v.setUint32(28, rate * 2, true)
  v.setUint16(32, 2, true)
  v.setUint16(34, 16, true)
  w(36, 'data')
  v.setUint32(40, pcm.length * 2, true)
  for (let i = 0; i < pcm.length; i++) {
    const s = Math.max(-1, Math.min(1, pcm[i]))
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true)
  }
  return new Blob([buf], { type: 'audio/wav' })
}

/** Sends audio to our own server route; the Sarvam key never leaves the server. */
export async function transcribe(lang: Lang, audio: Blob): Promise<string> {
  const cfg = STT_CONFIG[lang]
  if (cfg.provider !== 'sarvam') throw new Error('unsupported_provider')
  const wav = await toWav16k(audio)
  const r = await fetch(`/api/stt?lang=${lang}`, { method: 'POST', headers: { 'Content-Type': 'audio/wav' }, body: wav })
  const data = (await r.json().catch(() => ({}))) as { transcript?: string; error?: string }
  if (!r.ok) throw new Error(data.error ?? 'stt_failed')
  return (data.transcript ?? '').trim()
}

export type SttStatus = 'idle' | 'recording' | 'processing' | 'error'

/**
 * Microphone → transcript hook. Exposes live input level for the waveform,
 * ducks the music while recording, and broadcasts Ollie events.
 */
export function useSpeechInput(lang: Lang, onTranscript: (text: string) => void) {
  const [status, setStatus] = useState<SttStatus>('idle')
  const [error, setError] = useState<'denied' | 'failed' | null>(null)
  const [level, setLevel] = useState(0)
  const rec = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const raf = useRef(0)
  const limit = useRef<number>()
  const cancelled = useRef(false)
  const cb = useRef(onTranscript)
  cb.current = onTranscript

  const cleanup = useCallback(() => {
    cancelAnimationFrame(raf.current)
    window.clearTimeout(limit.current)
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    setLevel(0)
    music.duck(false)
  }, [])

  useEffect(() => () => {
    cancelled.current = true
    rec.current?.state === 'recording' && rec.current.stop()
    cleanup()
  }, [cleanup])

  const start = useCallback(async () => {
    if (status === 'recording' || status === 'processing') return
    setError(null)
    cancelled.current = false
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } })
      stream.current = s
      // Live level meter for the waveform animation
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const actx = new AC()
      const an = actx.createAnalyser()
      an.fftSize = 512
      actx.createMediaStreamSource(s).connect(an)
      const data = new Uint8Array(an.fftSize)
      const loop = () => {
        an.getByteTimeDomainData(data)
        let sum = 0
        for (const d of data) sum += ((d - 128) / 128) ** 2
        setLevel(Math.min(1, Math.sqrt(sum / data.length) * 4))
        raf.current = requestAnimationFrame(loop)
      }
      loop()

      const chunks: Blob[] = []
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].find((m) => MediaRecorder.isTypeSupported(m))
      const r = new MediaRecorder(s, mime ? { mimeType: mime } : undefined)
      rec.current = r
      r.ondataavailable = (e) => e.data.size && chunks.push(e.data)
      r.onstop = async () => {
        void actx.close()
        cleanup()
        if (cancelled.current) {
          setStatus('idle')
          ollieBus.emit('stt:cancel')
          return
        }
        setStatus('processing')
        ollieBus.emit('stt:processing')
        try {
          const text = await transcribe(lang, new Blob(chunks, { type: r.mimeType }))
          if (!text) throw new Error('empty')
          setStatus('idle')
          ollieBus.emit('stt:result')
          cb.current(text)
        } catch {
          setStatus('error')
          setError('failed')
          ollieBus.emit('stt:error')
        }
      }
      r.start()
      music.duck(true)
      setStatus('recording')
      ollieBus.emit('stt:start')
      limit.current = window.setTimeout(() => r.state === 'recording' && r.stop(), STT_MAX_SECONDS * 1000)
    } catch {
      cleanup()
      setStatus('error')
      setError('denied')
      ollieBus.emit('stt:error')
    }
  }, [status, lang, cleanup])

  const stop = useCallback(() => {
    if (rec.current?.state === 'recording') rec.current.stop()
  }, [])

  const cancel = useCallback(() => {
    cancelled.current = true
    stop()
  }, [stop])

  return { status, level, error, start, stop, cancel, toggle: status === 'recording' ? stop : start }
}

/** Light normalisation for matching spoken answers. */
export function normalizeSpeech(s: string) {
  return s
    .toLowerCase()
    .normalize('NFC')
    .replace(/[.,!?।॥"'“”‘’]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
