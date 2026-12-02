import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { sfx } from '../lib/sound'

/** Scalloped plumage: overlapping rows of barred feathers. */
const PLUMAGE = [
  'radial-gradient(circle at 50% 0%, #f1e6cc 0 34%, #c9ad7f 35% 52%, #8a6a44 53% 57%, transparent 58%)',
  'radial-gradient(circle at 50% 0%, #e6d6b2 0 34%, #b99a6c 35% 52%, #7a5a3a 53% 57%, transparent 58%)',
].join(', ')

function Feather({ angle, top, len, tone }: { angle: number; top: string; len: number; tone: number }) {
  const c = tone ? ['#e8dcc0', '#b99a6c'] : ['#d9c49c', '#9c7a4f']
  return (
    <div
      className="absolute right-[-2vh]"
      style={{
        top,
        width: `${len}vh`,
        height: `${len * 0.26}vh`,
        transform: `rotate(${angle}deg)`,
        transformOrigin: '100% 50%',
        borderRadius: '50% 8% 8% 50% / 50% 50% 50% 50%',
        background: `repeating-linear-gradient(90deg, transparent 0 7vh, rgba(90,68,48,0.35) 7vh 8vh), linear-gradient(180deg, ${c[0]}, ${c[1]})`,
        border: '3px solid #5a4430',
        boxShadow: 'inset 0 6px 0 rgba(255,255,255,0.35), 0 8px 20px rgba(43,26,14,0.35)',
      }}
    />
  )
}

function FeatherEdge({ flip }: { flip?: boolean }) {
  const feathers = Array.from({ length: 9 }, (_, i) => ({ angle: -24 + i * 6, top: `${4 + i * 11}%`, len: 46 - Math.abs(i - 4) * 3, tone: i % 2 }))
  return (
    <div className="relative h-full shrink-0" style={{ width: '40vh', transform: flip ? 'scaleX(-1)' : undefined }}>
      {feathers.map((f, i) => (
        <Feather key={i} {...f} />
      ))}
    </div>
  )
}

/**
 * Ollie's wing sweeps across the screen: the feathered edge covers the old scene,
 * `onCovered` swaps what's underneath, and the trailing edge reveals the new world.
 */
export function WingSweep({ onCovered, onDone, delay = 0, duration = 1.5 }: { onCovered: () => void; onDone?: () => void; delay?: number; duration?: number }) {
  const root = useRef<HTMLDivElement>(null)
  useGSAP(
    () => {
      const tl = gsap.timeline({ delay, onComplete: onDone })
      tl.call(() => sfx.whoosh())
        .fromTo('.ws-wing', { xPercent: 0, x: () => window.innerWidth, rotation: -6 }, { x: 0, xPercent: -100, rotation: 3, duration, ease: 'power2.inOut' })
        .call(onCovered, [], duration * 0.48) // the plumage fully covers the screen here
        .fromTo('.ws-dust', { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1.2, duration: 0.4, stagger: 0.03, yoyo: true, repeat: 1 }, duration * 0.3)
    },
    { scope: root },
  )

  return (
    <div ref={root} className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      <div className="ws-wing absolute top-[-30vh] flex h-[160vh]" style={{ width: '300vw' }}>
        <FeatherEdge />
        <div
          className="h-full flex-1"
          style={{
            background: `linear-gradient(90deg, rgba(43,26,14,0.25), rgba(255,240,200,0.15) 50%, rgba(43,26,14,0.25)), ${PLUMAGE}, #b99a6c`,
            backgroundSize: '100% 100%, 70px 44px, 70px 44px, auto',
            backgroundPosition: '0 0, 0 0, 35px 22px, 0 0',
            boxShadow: 'inset 0 0 160px rgba(60,40,20,0.55)',
          }}
        />
        <FeatherEdge flip />
      </div>
      {Array.from({ length: 18 }).map((_, i) => (
        <span
          key={i}
          className="ws-dust absolute rounded-full opacity-0"
          style={{ left: `${(i * 53) % 100}%`, top: `${(i * 37) % 100}%`, width: 8 + (i % 4) * 4, height: 8 + (i % 4) * 4, background: '#fff6c8', boxShadow: '0 0 18px 6px rgba(255,226,122,0.8)' }}
        />
      ))}
    </div>
  )
}
