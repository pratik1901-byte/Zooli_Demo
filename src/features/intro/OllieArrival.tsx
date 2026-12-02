import { useRef } from 'react'
import { FlyingOllie } from '../../components/FlyingOllie'
import { prefersReducedMotion } from '../../lib/a11y'
import { starBurst } from '../../lib/fx'
import { gsap, useGSAP } from '../../lib/gsap'
import { sfx } from '../../lib/sound'

/**
 * Principal Ollie's entrance: she flies in from off screen, banks once over
 * the child's head and settles onto her perch, where the portrait takes over.
 *
 * The flight is a GSAP motion path so she keeps her momentum through the
 * curve, and she lands where the portrait really is — the caller passes a ref
 * to it, so the hand-off lines up at any screen size. With reduced motion on
 * she simply appears and the portrait is revealed at once.
 */
export function OllieArrival({ target, onLanded }: { target: React.RefObject<HTMLElement>; onLanded: () => void }) {
  const root = useRef<HTMLDivElement>(null)
  const owl = useRef<HTMLDivElement>(null)

  useGSAP(
    () => {
      const el = owl.current
      const perch = target.current
      if (!el || !perch) return onLanded()

      const r = perch.getBoundingClientRect()
      const to = { x: r.left + r.width / 2, y: r.top + r.height / 2 }
      const W = window.innerWidth
      const H = window.innerHeight

      if (prefersReducedMotion()) {
        onLanded()
        return
      }

      gsap.set(el, { xPercent: -50, yPercent: -50, x: -W * 0.35, y: H * 0.2, scale: 0.35, opacity: 0 })

      gsap
        .timeline({ onComplete: onLanded })
        .call(() => sfx.whoosh())
        .to(el, { opacity: 1, duration: 0.5 }, 0)
        .to(
          el,
          {
            duration: 3.4,
            ease: 'power1.inOut',
            motionPath: {
              // In low from the left, a wide bank across the middle, then down onto the perch.
              path: [
                { x: W * 0.2, y: H * 0.48 },
                { x: W * 0.52, y: H * 0.26 },
                { x: W * 0.78, y: H * 0.44 },
                { x: to.x, y: to.y },
              ],
              curviness: 1.25,
            },
            scale: 1,
          },
          0,
        )
        // Bank into the turn, then level out for the landing.
        .to(el, { rotation: 12, duration: 1.1, ease: 'sine.inOut' }, 0.3)
        .to(el, { rotation: -8, duration: 1.1, ease: 'sine.inOut' }, 1.7)
        .to(el, { rotation: 0, duration: 0.7, ease: 'sine.out' }, 2.7)
        // Flare: wings spread wide and she slows into the perch.
        .to(el, { scale: 1.12, duration: 0.5, ease: 'power2.out' }, 2.9)
        .call(() => {
          sfx.sparkle()
          starBurst({ x: to.x / W, y: to.y / H })
        }, [], 3.3)
        .to(el, { opacity: 0, scale: 0.9, duration: 0.35, ease: 'power2.in' }, 3.35)
    },
    { scope: root },
  )

  return (
    <div ref={root} className="pointer-events-none fixed inset-0 z-[70] overflow-hidden" aria-hidden>
      <div ref={owl} className="absolute left-0 top-0 opacity-0">
        <FlyingOllie size={Math.min(360, window.innerWidth * 0.42)} flapping flapSpeed={0.17} />
      </div>
    </div>
  )
}
