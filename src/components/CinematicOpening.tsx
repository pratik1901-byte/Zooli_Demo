import { useRef, useState } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { music } from '../lib/music'
import { sfx } from '../lib/sound'
import { useStore } from '../state/store'
import { LightRays } from './Ambient'
import { FlyingOllie } from './FlyingOllie'
import { WingSweep } from './WingSweep'

export const LOGO = [
  { ch: 'Z', c: '#ffc21a', d: '#c67c00' },
  { ch: 'O', c: '#58b947', d: '#2f7a2c' },
  { ch: 'O', c: '#33aaf0', d: '#1a6fa8' },
  { ch: 'L', c: '#ff5c75', d: '#b8324a' },
  { ch: 'I', c: '#ff8a3d', d: '#c4531a' },
]

const logoFontPx = () => Math.max(88, Math.min(window.innerWidth * 0.17, 200))

type P = { sx: number; sy: number; tx: number; ty: number; size: number; delay: number; phase: number; speed: number; hue: number; logo: boolean }

/**
 * The 8-second cinematic intro, choreographed as a single GSAP master timeline:
 * dark forest → mist → golden particles → sunlight & camera push-in → particles form the logo →
 * Principal Ollie flies across (camera follows) → her wing sweeps us into Zooli.
 */
export function CinematicOpening({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const { t } = useStore()
  const root = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const owlRef = useRef<HTMLDivElement>(null)
  const [sweep, setSweep] = useState(false)
  const [revealed, setRevealed] = useState(false)

  useGSAP(
    () => {
      const canvas = canvasRef.current!
      const c = canvas.getContext('2d')!
      const W = window.innerWidth
      const H = window.innerHeight
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = W * dpr
      canvas.height = H * dpr
      c.scale(dpr, dpr)

      // Sample the logo's letter shapes to get particle targets.
      const fs = logoFontPx()
      const off = document.createElement('canvas')
      off.width = W
      off.height = H
      const oc = off.getContext('2d')!
      oc.font = `800 ${fs}px "Baloo 2", system-ui, sans-serif`
      oc.textAlign = 'center'
      oc.textBaseline = 'middle'
      oc.fillStyle = '#fff'
      oc.fillText('ZOOLI', W / 2, H * 0.42)
      const img = oc.getImageData(0, 0, W, H).data
      const step = Math.max(4, Math.round(fs / 30))
      const targets: { x: number; y: number }[] = []
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (img[(y * W + x) * 4 + 3] > 128) targets.push({ x, y })

      const parts: P[] = targets.map((tg) => ({
        sx: Math.random() * W,
        sy: H * 0.2 + Math.random() * H * 0.8,
        tx: tg.x + (Math.random() - 0.5) * step,
        ty: tg.y + (Math.random() - 0.5) * step,
        size: 0.8 + Math.random() * 1.8,
        delay: Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.8,
        hue: 38 + Math.random() * 18,
        logo: true,
      }))
      for (let i = 0; i < 160; i++)
        parts.push({ sx: Math.random() * W, sy: Math.random() * H, tx: 0, ty: 0, size: 0.6 + Math.random() * 2.2, delay: 0, phase: Math.random() * 7, speed: 0.2 + Math.random() * 0.6, hue: 40 + Math.random() * 15, logo: false })

      const st = { appear: 0, gather: 0, fade: 0, rise: 0 }
      const trail: { x: number; y: number; life: number; vx: number; vy: number }[] = []

      const draw = (time: number) => {
        c.clearRect(0, 0, W, H)
        c.globalCompositeOperation = 'lighter'
        for (const p of parts) {
          const dx = Math.sin(time * p.speed + p.phase) * 18
          const dy = Math.cos(time * p.speed * 0.8 + p.phase) * 14 - st.rise * 40 * p.speed
          let x = p.sx + dx
          let y = p.sy + dy
          let a = st.appear
          if (p.logo) {
            const g = Math.min(1, Math.max(0, (st.gather - p.delay) / 0.55))
            const e = g < 0.5 ? 4 * g * g * g : 1 - Math.pow(-2 * g + 2, 3) / 2
            x = x + (p.tx - x) * e
            y = y + (p.ty - y) * e
            a *= 1 - st.fade
          } else a *= 0.55 * (1 - st.fade * 0.5)
          if (a <= 0.01) continue
          const tw = 0.6 + 0.4 * Math.sin(time * 3 * p.speed + p.phase)
          c.fillStyle = `hsla(${p.hue}, 100%, 70%, ${0.16 * a * tw})`
          c.beginPath()
          c.arc(x, y, p.size * 3.2, 0, Math.PI * 2)
          c.fill()
          c.fillStyle = `hsla(${p.hue}, 100%, 88%, ${0.95 * a * tw})`
          c.beginPath()
          c.arc(x, y, p.size, 0, Math.PI * 2)
          c.fill()
        }
        // Sparkle trail behind Ollie
        for (let i = trail.length - 1; i >= 0; i--) {
          const s = trail[i]
          s.life -= 0.018
          s.x += s.vx
          s.y += s.vy
          if (s.life <= 0) {
            trail.splice(i, 1)
            continue
          }
          c.fillStyle = `hsla(46, 100%, 80%, ${s.life})`
          c.beginPath()
          c.arc(s.x, s.y, 2.5 * s.life + 0.5, 0, Math.PI * 2)
          c.fill()
        }
        c.globalCompositeOperation = 'source-over'
      }
      const tick = (time: number) => draw(time)
      gsap.ticker.add(tick)

      const owl = owlRef.current!
      const ow = owl.offsetWidth
      const oh = owl.offsetHeight
      const emitTrail = () => {
        const x = Number(gsap.getProperty(owl, 'x')) + ow * 0.25
        const y = Number(gsap.getProperty(owl, 'y')) + oh * 0.55
        for (let i = 0; i < 3; i++) trail.push({ x, y, life: 1, vx: -1 - Math.random() * 2, vy: (Math.random() - 0.5) * 1.5 })
      }

      gsap.set('.op-letter', { opacity: 0, scale: 0.7, filter: 'blur(10px)' })
      gsap.set(owl, { x: -ow * 1.2, y: H * 0.62, scale: 0.55, rotation: -8 })

      const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' } })
      tl
        // 1–2. Dark forest, soft mist
        .fromTo('.op-mist', { opacity: 0 }, { opacity: 1, duration: 1.4, stagger: 0.2 }, 0)
        .to('.op-mist', { xPercent: (i) => (i % 2 ? -12 : 12), duration: 8, ease: 'sine.inOut' }, 0)
        // 3. Golden particles appear
        .to(st, { appear: 1, duration: 1.4, ease: 'power1.out' }, 0.3)
        // 4. Warm sunlight enters through the trees
        .to('.op-sun', { opacity: 1, duration: 2.2 }, 1.0)
        .to('.op-warm', { opacity: 0.55, duration: 2.6 }, 1.0)
        // 5. Camera moves forward
        .fromTo('.op-bg', { scale: 1.45, filter: 'brightness(0.22) blur(4px) saturate(0.8)' }, { scale: 1.12, filter: 'brightness(0.62) blur(0px) saturate(1.1)', duration: 4.2, ease: 'power1.inOut' }, 0)
        .to('.op-mist', { scale: 1.6, duration: 4.2, ease: 'power1.in' }, 0.2)
        // 6. Particles gather into the ZOOLI logo
        .to(st, { gather: 1.05, duration: 2.0, ease: 'none' }, 2.0)
        .call(() => sfx.sparkle(), [], 2.4)
        // 7. Logo glows
        .call(() => music.swell(), [], 3.7)
        .to('.op-letter', { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.7, stagger: 0.07, ease: 'back.out(2.2)' }, 3.8)
        .to(st, { fade: 1, duration: 0.8 }, 3.9)
        .fromTo('.op-glow', { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1.1, duration: 1.2, ease: 'power2.out' }, 3.8)
        .fromTo('.op-tag', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6 }, 4.4)
        // 8–10. Principal Ollie enters and flies across; the camera follows her
        .to(owl, {
          duration: 2.1,
          ease: 'power1.inOut',
          motionPath: {
            path: [
              { x: W * 0.08, y: H * 0.55 },
              { x: W * 0.32, y: H * 0.68 },
              { x: W * 0.58, y: H * 0.5 },
              { x: W * 0.95, y: H * 0.22 },
            ],
            curviness: 1.3,
          },
          scale: 1.25,
          rotation: -14,
          onUpdate: emitTrail,
        }, 4.4)
        .call(() => sfx.whoosh(), [], 4.5)
        .to('.op-bg', { xPercent: -6, scale: 1.2, duration: 2.1, ease: 'power1.inOut' }, 4.4)
        .to('.op-logo', { xPercent: -18, y: -40, opacity: 0.85, duration: 2.1, ease: 'power1.inOut' }, 4.6)
        .to(st, { rise: 1, duration: 2.1 }, 4.4)
        // 11. Her wing sweeps us into the Zooli world
        .call(() => setSweep(true), [], 6.2)

      return () => {
        gsap.ticker.remove(tick)
      }
    },
    { scope: root },
  )

  return (
    <div ref={root} className="pointer-events-none fixed inset-0 z-[60] overflow-hidden">
      <div className="absolute inset-0 bg-[#0b0614]" style={{ visibility: revealed ? 'hidden' : 'visible' }}>
      <img src="/assets/scenes/tree.webp" alt="" className="op-bg absolute inset-0 h-full w-full object-cover" style={{ filter: 'brightness(0.22) blur(4px)' }} />
      <div className="op-warm absolute inset-0 opacity-0" style={{ background: 'radial-gradient(circle at 15% 0%, rgba(255,200,110,0.9) 0%, rgba(255,170,80,0.25) 40%, transparent 70%)', mixBlendMode: 'soft-light' }} />
      <div className="op-sun absolute inset-0 opacity-0">
        <LightRays origin="12% -8%" />
      </div>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="op-mist absolute opacity-0"
          style={{
            left: `${-20 + i * 30}%`,
            top: `${45 + (i % 2) * 15}%`,
            width: '80%',
            height: '50%',
            background: 'radial-gradient(ellipse, rgba(220,215,255,0.22) 0%, rgba(220,215,255,0) 65%)',
            filter: 'blur(20px)',
          }}
        />
      ))}
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 35%, rgba(5,2,12,0.8) 100%)' }} />

      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* The real logo the particles become */}
      <div className="op-logo absolute left-0 right-0 flex flex-col items-center" style={{ top: `calc(42% - ${logoFontPx() * 0.62}px)` }}>
        <div className="op-glow pointer-events-none absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0" style={{ background: 'radial-gradient(circle, rgba(255,213,79,0.5) 0%, rgba(255,213,79,0) 62%)' }} />
        <div className="relative flex items-end">
          {LOGO.map((l, i) => (
            <span
              key={i}
              className="op-letter inline-block font-extrabold leading-none"
              style={{
                fontSize: logoFontPx(),
                color: l.c,
                WebkitTextStroke: '6px #fff',
                paintOrder: 'stroke fill',
                textShadow: `0 12px 0 ${l.d}, 0 0 40px rgba(255,226,122,0.75)`,
                marginLeft: i ? -6 : 0,
              }}
            >
              {l.ch}
            </span>
          ))}
        </div>
        <p className="op-tag text-storybook mt-2 text-2xl font-bold opacity-0 md:text-4xl">✨ {t('appTag')} ✨</p>
      </div>

      <div className="absolute left-0 top-0 z-10" style={{ willChange: 'transform' }}>
        <FlyingOllie ref={owlRef} size={Math.min(320, window.innerWidth * 0.3)} />
      </div>

      </div>

      {sweep && (
        <WingSweep
          duration={1.6}
          onCovered={() => {
            // Under the wing: drop the opening scene and let the bright world appear beneath.
            setRevealed(true)
            onReveal()
          }}
          onDone={onDone}
        />
      )}
    </div>
  )
}
