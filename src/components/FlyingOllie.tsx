import { forwardRef, useRef } from 'react'
import { prefersReducedMotion } from '../lib/a11y'
import { gsap, useGSAP } from '../lib/gsap'

/**
 * Principal Ollie on the wing — the flight rig from the first ZOOLI draft,
 * built from her own artwork rather than drawn as a vector:
 *
 *   [data-flight-bob]        rises and falls with every wing beat
 *     [data-tail]            barred tail fan, spread behind her
 *     [data-wing=left|right] painted owl wings, hinged at the shoulders
 *     the bust               Ollie herself, chest up
 *
 * Each beat sweeps down hard — the wing foreshortens as it comes toward us —
 * then recovers more gently, which is what makes the flight read as flight.
 *
 * `size` is how wide Ollie is on screen *including her wings*, so callers can
 * size her against the viewport without doing the wingspan arithmetic.
 */

/** ollie-perched.webp is 665×700; the flying forms share that frame. */
const ASPECT = 700 / 665
/** Where the chest-up crop (ollie-bust.webp) sits inside that frame, in %. */
const BUST = { left: 9.17, width: 86.77 }
/** ollie-wing.webp is 901×325. */
const WING_RATIO = 325 / 901
/** One wing, as a multiple of Ollie's body width. */
const WING_SPAN = 1.35
/**
 * Wing tips reach 1.0095 body-widths left of the body box and 2.0095 right of
 * it (see the hinge offsets below), so the whole bird is this many bodies wide.
 */
const FULL_SPAN = 3.019

export const FlyingOllie = forwardRef<HTMLDivElement, { size?: number; flapping?: boolean; flapSpeed?: number }>(function FlyingOllie(
  { size = 220, flapping = true, flapSpeed = 0.17 },
  ref,
) {
  const root = useRef<HTMLDivElement>(null)
  // Ollie's body, sized so that she and her wings together are `size` wide.
  const body = size / FULL_SPAN

  useGSAP(
    () => {
      const left = '[data-wing=left]'
      const right = '[data-wing=right]'
      const bob = '[data-flight-bob]'
      const tail = '[data-tail]'

      // Wings held up and back, ready for the first downstroke.
      gsap.set(left, { rotation: 34, scaleY: 1 })
      gsap.set(right, { rotation: -34, scaleY: 1 })
      if (!flapping || prefersReducedMotion()) return

      const down = flapSpeed * 0.9
      const up = flapSpeed * 1.15
      const tl = gsap
        .timeline({ repeat: -1 })
        // downstroke
        .to(left, { rotation: -26, scaleY: 0.72, scaleX: 0.94, duration: down, ease: 'power2.in' }, 0)
        .to(right, { rotation: 26, scaleY: 0.72, scaleX: 0.94, duration: down, ease: 'power2.in' }, 0)
        .to(bob, { y: -0.055 * body, duration: down, ease: 'power1.out' }, 0)
        .to(tail, { scaleY: 0.9, duration: down, ease: 'sine.inOut' }, 0)
        // recovery
        .to(left, { rotation: 34, scaleY: 1, scaleX: 1, duration: up, ease: 'sine.inOut' }, down)
        .to(right, { rotation: -34, scaleY: 1, scaleX: 1, duration: up, ease: 'sine.inOut' }, down)
        .to(bob, { y: 0.028 * body, duration: up, ease: 'sine.inOut' }, down)
        .to(tail, { scaleY: 1.04, duration: up, ease: 'sine.inOut' }, down)
      return () => tl.kill()
    },
    { scope: root, dependencies: [flapping, flapSpeed, body] },
  )

  const bodyHeight = body * ASPECT
  const wingWidth = body * WING_SPAN
  const wingTop = bodyHeight * 0.34 - wingWidth * WING_RATIO * 0.4
  // The box keeps the old 4:3 footprint, with the body centred inside it.
  const boxHeight = size * 0.75

  return (
    <div ref={ref} className="pointer-events-none relative" style={{ width: size, height: boxHeight }} aria-label="Principal Ollie flying">
      <div
        ref={root}
        className="absolute"
        style={{ width: body, height: bodyHeight, left: (size - body) / 2, top: (boxHeight - bodyHeight) / 2 }}
      >
        <div data-flight-bob className="absolute inset-0">
          {/* tail fan, spread behind the body */}
          <Img data-tail src="/assets/cutouts/ollie-tail.webp" className="absolute" style={{ width: '46%', left: '27%', top: '44%', transformOrigin: '50% 0%' }} />
          {/* wings, hinged at the shoulders */}
          <div
            data-wing="left"
            className="absolute"
            style={{ width: wingWidth, left: body * 0.3 - wingWidth * 0.97, top: wingTop, transformOrigin: '97% 40%' }}
          >
            <Img src="/assets/cutouts/ollie-wing.webp" className="relative block w-full" />
          </div>
          <div
            data-wing="right"
            className="absolute"
            style={{ width: wingWidth, left: body * 0.7 - wingWidth * 0.03, top: wingTop, transformOrigin: '3% 40%' }}
          >
            <Img src="/assets/cutouts/ollie-wing.webp" className="relative block w-full" style={{ transform: 'scaleX(-1)' }} />
          </div>
          {/* Ollie herself, chest up */}
          <Img
            src="/assets/cutouts/ollie-bust.webp"
            className="absolute drop-shadow-[0_10px_14px_rgba(40,20,5,0.35)]"
            style={{ left: `${BUST.left}%`, width: `${BUST.width}%`, top: 0 }}
          />
        </div>
      </div>
    </div>
  )
})

function Img({ className = '', ...rest }: React.ImgHTMLAttributes<HTMLImageElement> & { [data: `data-${string}`]: string | undefined }) {
  return <img alt="" draggable={false} className={`select-none ${className}`} {...rest} />
}
