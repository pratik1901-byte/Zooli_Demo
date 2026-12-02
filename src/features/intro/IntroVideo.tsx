import { motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Fireflies } from '../../components/Ambient'
import { music } from '../../lib/music'
import { sfx } from '../../lib/sound'
import { useStore } from '../../state/store'

/** The only place the intro video path is written down. See public/videos/README.md. */
export const INTRO_VIDEO_SRC = '/videos/zooli-intro.mp4'
export const INTRO_POSTER_SRC = '/videos/zooli-intro-poster.jpg'

/**
  * If the video has not started by now, assume the browser is refusing to play
  * it on its own and offer a Play button. A big first chunk over a slow
  * connection is normal, so this is generous.
  */
const START_TIMEOUT_MS = 10000

/**
 * Is the video actually there?
 *
 * A dev server and most static hosts answer an unknown path with `index.html`
 * and HTTP 200, so "did it 404?" is not a reliable question. We ask for the
 * first two bytes and check the content type instead, which gives a definite
 * answer before the player is ever mounted.
 */
async function videoIsAvailable(src: string) {
  try {
    const res = await fetch(src, { headers: { Range: 'bytes=0-1' } })
    if (!res.ok && res.status !== 206) return false
    const type = res.headers.get('content-type') ?? ''
    return type.startsWith('video/') || type === 'application/octet-stream'
  } catch {
    return false
  }
}

/**
 * ZOOLI's introduction video.
 *
 * - Plays on launch, before the app itself, with its soundtrack. Browsers
 *   refuse to start sound on their own, so when that happens one big Start
 *   button appears; the tap that starts it is also what allows the audio.
 * - There are no controls over the video — no skip, no sound toggle — so the
 *   opening is never half-watched.
 * - Fades straight into the app when it ends. The video already contains its own
 *   opening and transition, so `onFinish('played')` tells the welcome screen to
 *   skip the in-app cinematic opening — the child never sees two introductions.
 * - If the file is missing, fails to load, or will not autoplay, it reports
 *   `'unavailable'` and the app continues with its original opening.
 */
export function IntroVideo({ onFinish }: { onFinish: (outcome: 'played' | 'unavailable') => void }) {
  const { t } = useStore()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  /** Autoplay was refused: the child (or parent) taps once to start it. */
  const [blocked, setBlocked] = useState(false)
  const [leaving, setLeaving] = useState(false)
  /** `checking` until we know the file is really a video. */
  const [probe, setProbe] = useState<'checking' | 'ok'>('checking')
  const settled = useRef(false)

  /** Leave exactly once, whatever happens first. */
  const finish = useCallback(
    (outcome: 'played' | 'unavailable') => {
      if (settled.current) return
      settled.current = true
      // The video borrowed the soundtrack; hand it back as we leave, or the
      // app (and every celebration in it) would stay silent.
      music.setEnabled(true)
      if (outcome === 'unavailable') return onFinish(outcome)
      // A short fade so the hand-off into Zooli stays cinematic.
      setLeaving(true)
      window.setTimeout(() => onFinish(outcome), 700)
    },
    [onFinish],
  )

  // Is there a video to play at all? Settle that before mounting the player.
  useEffect(() => {
    let live = true
    void videoIsAvailable(INTRO_VIDEO_SRC).then((ok) => {
      if (!live) return
      if (ok) setProbe('ok')
      else finish('unavailable')
    })
    return () => {
      live = false
    }
  }, [finish])

  // Start playing. A rejected promise means the browser refused autoplay.
  useEffect(() => {
    if (probe !== 'ok') return
    const v = videoRef.current
    if (!v) return
    /*
     * There are no controls over the video, so this is the only chance to get
     * the soundtrack: ask for sound first, and if the browser refuses (most
     * will, without a tap) start again muted so the introduction still plays.
     * Only when even a muted start is refused do we ask for a tap.
     */
    v.muted = false
    v.volume = 1
    const attempt = v.play()
    if (attempt && typeof attempt.catch === 'function') {
      // Refused: the introduction is meant to be heard, so ask for one tap
      // rather than playing it silently.
      attempt.catch(() => setBlocked(true))
      attempt.then(() => music.setEnabled(false), () => undefined)
    }
    const guard = window.setTimeout(() => {
      if (!settled.current && v.paused) setBlocked(true)
    }, START_TIMEOUT_MS)
    return () => window.clearTimeout(guard)
  }, [finish, probe])

  /** The tap that starts a refused video is also the gesture that allows sound. */
  function startByHand() {
    const v = videoRef.current
    if (!v) return
    sfx.tap()
    v.muted = false
    v.volume = 1
    music.setEnabled(false)
    void v.play().then(
      () => setBlocked(false),
      () => {
        // Still refused with sound: fall back to a muted start.
        v.muted = true
        void v.play().then(() => setBlocked(false), () => finish('unavailable'))
      },
    )
  }

  return (
    <motion.div
      className="fixed inset-0 z-[200] bg-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: leaving ? 0.7 : 0.4, ease: 'easeInOut' }}
      aria-label="Zooli introduction"
    >
      {/* A living backdrop, so a slow first frame never shows a black rectangle. */}
      <div className="absolute inset-0">
        <img src="/assets/scenes/tree.webp" alt="" className="h-full w-full object-cover opacity-50" />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 45%, rgba(20,10,40,0.45) 0%, rgba(10,6,16,0.95) 75%)' }} />
        <Fireflies count={22} seed={5} />
      </div>

      {probe === 'ok' && (
        <video
          ref={videoRef}
          className="absolute inset-0 h-full w-full object-contain"
          src={INTRO_VIDEO_SRC}
          poster={INTRO_POSTER_SRC}
          autoPlay
          playsInline
          preload="auto"
          onPlaying={() => setStarted(true)}
          onEnded={() => finish('played')}
          onError={() => finish('unavailable')}
        />
      )}

      {/* Gentle vignette, so the footage sits softly inside the screen. */}
      <div className="pointer-events-none absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, transparent 25%, transparent 70%, rgba(0,0,0,0.5) 100%)' }} />

      {/* Autoplay refused: one big tap starts the introduction, with sound. */}
      {blocked && !started && !leaving && (
        <div className="absolute inset-0 grid place-items-center">
          <button
            onClick={startByHand}
            className="flex items-center gap-4 rounded-full py-4 pl-4 pr-8 text-2xl font-extrabold text-bark-800 transition-transform active:scale-95 md:text-3xl"
            style={{ background: '#fff8ea', border: '4px solid #fff', boxShadow: '0 7px 0 #7a5130, 0 14px 26px rgba(0,0,0,0.5)' }}
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-sun-400 text-3xl md:h-20 md:w-20">▶</span>
            {t('start')}
          </button>
        </div>
      )}

      {/* Quiet hint while the first frames load. */}
      {!started && !blocked && !leaving && (
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <motion.span className="text-5xl" animate={{ y: [0, -12, 0], rotate: [0, -6, 6, 0] }} transition={{ duration: 2.4, repeat: Infinity }}>
            🦉
          </motion.span>
        </div>
      )}
    </motion.div>
  )
}
