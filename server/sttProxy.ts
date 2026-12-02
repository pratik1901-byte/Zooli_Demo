/**
 * Server-side Sarvam STT proxy, mounted on the Vite dev and preview servers.
 * The browser posts raw WAV audio to /api/stt?lang=xx; only this code ever sees SARVAM_API_KEY.
 */
import type { IncomingMessage, ServerResponse } from 'node:http'
import type { Plugin } from 'vite'
import { STT_CONFIG } from '../src/config/stt'

const SARVAM_URL = 'https://api.sarvam.ai/speech-to-text'
const MAX_BYTES = 6 * 1024 * 1024

function send(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')
  res.end(JSON.stringify(body))
}

function readBody(req: IncomingMessage): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let size = 0
    req.on('data', (c: Buffer) => {
      size += c.length
      if (size > MAX_BYTES) {
        reject(new Error('too_large'))
        req.destroy()
        return
      }
      chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })
}

function handler(getKey: () => string | undefined) {
  return async (req: IncomingMessage, res: ServerResponse, next: () => void) => {
    const url = new URL(req.url ?? '/', 'http://localhost')
    if (!url.pathname.startsWith('/api/stt')) return next()

    if (url.pathname === '/api/stt/health') return send(res, 200, { configured: Boolean(getKey()) })
    if (req.method !== 'POST') return send(res, 405, { error: 'method_not_allowed' })

    const key = getKey()
    if (!key) return send(res, 503, { error: 'stt_not_configured' })

    const lang = url.searchParams.get('lang') as keyof typeof STT_CONFIG | null
    const cfg = lang ? STT_CONFIG[lang] : undefined
    if (!cfg) return send(res, 400, { error: 'unsupported_language' })

    let audio: Buffer
    try {
      audio = await readBody(req)
    } catch {
      return send(res, 413, { error: 'audio_too_large' })
    }
    if (audio.length < 1000) return send(res, 400, { error: 'audio_too_short' })

    const form = new FormData()
    form.append('file', new Blob([audio], { type: 'audio/wav' }), 'speech.wav')
    form.append('model', cfg.model)
    form.append('language_code', cfg.languageCode)
    form.append('mode', 'transcribe')

    try {
      const r = await fetch(SARVAM_URL, { method: 'POST', headers: { 'api-subscription-key': key }, body: form })
      const data = (await r.json().catch(() => ({}))) as { transcript?: string; language_code?: string; error?: { message?: string } }
      if (!r.ok) {
        // Log details server-side only; the browser gets a generic error.
        console.error('[stt] Sarvam error', r.status, data?.error?.message ?? '')
        return send(res, 502, { error: 'stt_failed' })
      }
      return send(res, 200, { transcript: data.transcript ?? '', languageCode: data.language_code ?? cfg.languageCode })
    } catch (e) {
      console.error('[stt] request failed', (e as Error).message)
      return send(res, 502, { error: 'stt_unreachable' })
    }
  }
}

export function sttProxy(env: Record<string, string>): Plugin {
  const getKey = () => env.SARVAM_API_KEY || process.env.SARVAM_API_KEY
  return {
    name: 'zooli-stt-proxy',
    configureServer(server) {
      server.middlewares.use(handler(getKey))
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler(getKey))
    },
  }
}
