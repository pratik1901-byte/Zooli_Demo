import { useRef } from 'react'
import { prefersReducedMotion } from '../../lib/a11y'
import { gsap, useGSAP } from '../../lib/gsap'
import { music } from '../../lib/music'
import { sfx } from '../../lib/sound'

/**
 * The tornado that carries a child to class — seen from directly above.
 *
 *   1. gather  dust rings start to turn overhead and the funnel opens
 *   2. suck    everything spirals into the eye of the storm: the leaves and
 *              butterflies, the ZOOLI letters, Ollie's feathers — and the view
 *              itself, which is wound down into the middle with them
 *   3. dark    the screen is covered, so the scene underneath is switched here
 *   4. wake    eyelids part, blink once, and the classroom is simply there
 *
 * It is deliberately unhurried (about seven seconds): a small child should be
 * able to watch each part happen rather than catch up with it afterwards.
 * Mounted once in App and asked for with `sceneFx.teleport()`.
 */

/** What the storm picks up on its way past. */
const DEBRIS = ['Z', 'O', 'O', 'L', 'I', '🍃', '🦋', '🍂', '⭐', '🪶', '🌸', '🍃', '✨', '🦋', '🍁', '⭐', '🪶', '🍃']
const ARMS = 7
const DUST = 34

export function Teleport({ onCovered, onDone }: { onCovered: () => void; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const W = window.innerWidth
      const H = window.innerHeight
      const cx = W / 2
      const cy = H / 2
      // The scene underneath, so the child's own point of view is pulled in too.
      const scene = document.querySelector('[data-scene]') as HTMLElement | null

      // Eyes open, nothing covering: the storm has to be seen before it takes you.
      gsap.set('.tp-lid-top', { yPercent: -105 })
      gsap.set('.tp-lid-bottom', { yPercent: 105 })
      gsap.set(['.tp-blur', '.tp-vignette', '.tp-dark'], { opacity: 0 })

      if (prefersReducedMotion()) {
        gsap
          .timeline({ onComplete: onDone })
          .to('.tp-dark', { opacity: 1, duration: 0.25 })
          .call(onCovered)
          .to(['.tp-lid-top', '.tp-lid-bottom'], { yPercent: (i) => (i ? 100 : -100), duration: 0.4 }, '+=0.15')
          .to('.tp-dark', { opacity: 0, duration: 0.2 }, '<')
        return
      }

      /** Spiral a thing from where it sits into the eye of the storm. */
      const sucked = (el: Element, index: number, start: number, length: number) => {
        const r0 = Math.hypot(Number(gsap.getProperty(el, 'x')) - 0, Number(gsap.getProperty(el, 'y')) - 0) || 1
        const state = { r: r0, a: Number(gsap.getProperty(el, 'rotation')) || 0 }
        const a0 = (index / DEBRIS.length) * Math.PI * 2 + (index % 3) * 0.4
        const turns = Math.PI * (2.6 + (index % 4) * 0.5)
        const spin = { p: 0 }
        return gsap.to(spin, {
          p: 1,
          duration: length,
          ease: 'power2.in',
          onUpdate: () => {
            const p = spin.p
            const radius = state.r * (1 - p)
            const angle = a0 + turns * p
            gsap.set(el, {
              x: cx + Math.cos(angle) * radius,
              y: cy + Math.sin(angle) * radius * 0.78, // squashed: we are looking down at it
              scale: 1 - p * 0.92,
              rotation: angle * (180 / Math.PI) * 1.4,
              opacity: p > 0.88 ? (1 - p) / 0.12 : 1,
            })
          },
        }).delay(start)
      }

      // A timeline that was thrown away (a remount, or a second request)
      // must not tear the live overlay down when it finishes.
      let live = true
      const tl = gsap.timeline({ onComplete: () => live && onDone() })

      // --- 1. The sky starts to turn (slow, so it can be noticed) ---
      tl.call(() => {
        sfx.whoosh()
        music.swell()
      })
        .fromTo('.tp-funnel', { opacity: 0, scale: 1.6, rotate: 0 }, { opacity: 1, scale: 1, rotate: 160, duration: 1.6, ease: 'power1.inOut' }, 0)
        .fromTo('.tp-arm', { opacity: 0, scaleX: 0.4 }, { opacity: 0.85, scaleX: 1, duration: 1.1, stagger: 0.07 }, 0.2)
        .to('.tp-spin', { rotation: 1080, duration: 4.6, ease: 'power2.in' }, 0)
        .fromTo('.tp-eye', { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, 0.8)

      // --- 2. Everything is drawn in, the view with it ---
      gsap.utils.toArray<HTMLElement>('.tp-debris').forEach((el, i) => {
        // Scatter each piece around the edges before the storm takes it.
        const a = (i / DEBRIS.length) * Math.PI * 2
        const spread = Math.max(W, H) * (0.38 + (i % 5) * 0.08)
        gsap.set(el, { x: cx + Math.cos(a) * spread, y: cy + Math.sin(a) * spread * 0.8, opacity: 0, scale: 1 })
        tl.to(el, { opacity: 1, duration: 0.4 }, 0.9 + i * 0.045)
        tl.add(sucked(el, i, 0, 2.6 + (i % 3) * 0.35), 1.1 + i * 0.05)
      })
      gsap.utils.toArray<HTMLElement>('.tp-dustmote').forEach((el, i) => {
        const a = Math.random() * Math.PI * 2
        const spread = Math.max(W, H) * (0.2 + Math.random() * 0.45)
        gsap.set(el, { x: cx + Math.cos(a) * spread, y: cy + Math.sin(a) * spread * 0.8 })
        tl.add(sucked(el, i, 0, 2.2 + Math.random() * 1.4), 0.7 + Math.random() * 1.6)
      })

      if (scene) {
        // The world itself is wound down into the funnel: this is the POV going in.
        tl.to(scene, { transformOrigin: '50% 50%', duration: 0.01 }, 0)
          .to(scene, { rotation: 36, scale: 0.94, filter: 'blur(1px)', duration: 1.6, ease: 'power1.in' }, 1.0)
          .to(scene, { rotation: 520, scale: 0.02, filter: 'blur(7px)', opacity: 0.35, duration: 2.0, ease: 'power3.in' }, 2.6)
      }

      // --- 3. Into the dark: eyes shut while the world is swallowed ---
      tl.to('.tp-dark', { opacity: 1, duration: 0.7, ease: 'power2.in' }, 3.9)
        .to(['.tp-funnel', '.tp-arm', '.tp-eye'], { opacity: 0, duration: 0.5 }, 4.2)
        .call(() => sfx.sparkle(), [], 4.5)
        // Hidden by the dark: shut the lids and put the waking haze in place.
        .set(['.tp-lid-top', '.tp-lid-bottom'], { yPercent: 0 }, 4.6)
        .set(['.tp-blur', '.tp-vignette'], { opacity: 1 }, 4.6)
        .call(() => live && onCovered(), [], 4.7)

      // --- 4. Waking up in the classroom: eyes open, blink, open wide ---
      tl.call(() => sfx.gentle(), [], 5.0)
        .to('.tp-lid-top', { yPercent: -62, duration: 0.75, ease: 'power2.out' }, 5.0)
        .to('.tp-lid-bottom', { yPercent: 62, duration: 0.75, ease: 'power2.out' }, 5.0)
        .to('.tp-dark', { opacity: 0, duration: 0.5 }, 5.0)
        .to('.tp-blur', { opacity: 0, duration: 1.1, ease: 'power2.out' }, 5.1)
        // a sleepy blink
        .to('.tp-lid-top', { yPercent: -18, duration: 0.22, ease: 'power2.in' }, 5.9)
        .to('.tp-lid-bottom', { yPercent: 18, duration: 0.22, ease: 'power2.in' }, 5.9)
        .to('.tp-lid-top', { yPercent: -105, duration: 0.8, ease: 'power2.out' }, 6.2)
        .to('.tp-lid-bottom', { yPercent: 105, duration: 0.8, ease: 'power2.out' }, 6.2)
        .to('.tp-vignette', { opacity: 0, duration: 0.9 }, 6.3)

      return () => {
        live = false
        tl.kill()
      }
    },
    { scope: root },
  )

  return (
    <div ref={root} className="pointer-events-none fixed inset-0 z-[150] overflow-hidden" aria-hidden>
      {/* The funnel, seen from directly above */}
      <div className="tp-funnel absolute left-1/2 top-1/2 h-[190vmax] w-[190vmax] -translate-x-1/2 -translate-y-1/2 opacity-0">
        <div
          className="tp-spin absolute inset-0 rounded-full"
          style={{
            background:
              'conic-gradient(from 0deg, rgba(90,70,120,0) 0deg, rgba(150,130,190,0.55) 40deg, rgba(60,45,90,0) 90deg, rgba(170,150,210,0.45) 150deg, rgba(60,45,90,0) 210deg, rgba(140,120,180,0.5) 280deg, rgba(60,45,90,0) 340deg)',
            maskImage: 'radial-gradient(circle, black 8%, rgba(0,0,0,0.75) 32%, transparent 62%)',
            WebkitMaskImage: 'radial-gradient(circle, black 8%, rgba(0,0,0,0.75) 32%, transparent 62%)',
          }}
        />
        {/* Curved arms of dust */}
        {Array.from({ length: ARMS }).map((_, i) => (
          <span
            key={i}
            className="tp-arm tp-spin absolute left-1/2 top-1/2 origin-center rounded-full opacity-0"
            style={{
              width: `${54 + i * 6}vmax`,
              height: `${54 + i * 6}vmax`,
              marginLeft: `-${(54 + i * 6) / 2}vmax`,
              marginTop: `-${(54 + i * 6) / 2}vmax`,
              border: `${3 + (i % 3)}px solid rgba(221,208,255,${0.42 - i * 0.04})`,
              borderTopColor: 'transparent',
              borderRightColor: 'transparent',
              transform: `rotate(${i * 51}deg)`,
              filter: 'blur(1px)',
            }}
          />
        ))}
      </div>

      {/* The dark eye of the storm */}
      <div
        className="tp-eye absolute left-1/2 top-1/2 h-[26vmin] w-[26vmin] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
        style={{ background: 'radial-gradient(circle, #0a0612 30%, rgba(40,20,70,0.6) 70%, rgba(40,20,70,0) 100%)', boxShadow: '0 0 90px 30px rgba(30,16,54,0.8)' }}
      />

      {/* Leaves, letters and butterflies on their way in */}
      {DEBRIS.map((d, i) => (
        <span
          key={i}
          className="tp-debris absolute left-0 top-0 opacity-0"
          style={{
            marginLeft: -18,
            marginTop: -18,
            fontSize: /[A-Z]/.test(d) ? 52 : 36,
            fontWeight: 800,
            color: /[A-Z]/.test(d) ? ['#ffc21a', '#58b947', '#33aaf0', '#ff5c75', '#ff8a3d'][i % 5] : undefined,
            WebkitTextStroke: /[A-Z]/.test(d) ? '3px #fff' : undefined,
            textShadow: /[A-Z]/.test(d) ? '0 4px 0 rgba(0,0,0,0.35)' : undefined,
            filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.4))',
          }}
        >
          {d}
        </span>
      ))}

      {/* Fine dust, so the air itself is moving */}
      {Array.from({ length: DUST }).map((_, i) => (
        <span
          key={i}
          className="tp-dustmote absolute left-0 top-0 rounded-full"
          style={{
            width: 4 + (i % 4) * 3,
            height: 4 + (i % 4) * 3,
            background: i % 3 === 0 ? 'rgba(255,226,122,0.9)' : i % 3 === 1 ? 'rgba(221,208,255,0.85)' : 'rgba(255,255,255,0.7)',
            boxShadow: '0 0 10px rgba(255,255,255,0.5)',
          }}
        />
      ))}

      {/* Full dark at the moment of travel */}
      <div className="tp-dark absolute inset-0 bg-[#07040d] opacity-0" />

      {/* Waking up: eyelids, a soft focus pull and a vignette */}
      <div className="tp-lid-top absolute inset-x-0 top-0 h-[52%] bg-[#07040d]" style={{ borderBottomLeftRadius: '50% 36px', borderBottomRightRadius: '50% 36px' }} />
      <div className="tp-lid-bottom absolute inset-x-0 bottom-0 h-[52%] bg-[#07040d]" style={{ borderTopLeftRadius: '50% 36px', borderTopRightRadius: '50% 36px' }} />
      <div className="tp-blur absolute inset-0" style={{ backdropFilter: 'blur(10px)', background: 'rgba(10,6,18,0.25)' }} />
      <div className="tp-vignette absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(5,2,10,0.85) 100%)' }} />
    </div>
  )
}
