import { useEffect, useRef, useState } from 'react'
import { FlyingOllie } from '../../components/FlyingOllie'
import { BitIcon } from '../../components/Icons'
import { BIT_BY_ID } from '../../data/rewards'
import { gsap } from '../../lib/gsap'
import { sfx } from '../../lib/sound'
import { ollieFlight, type FlightRequest } from './ollieFlight'

/** One flight in progress: Ollie, her arc, and anything she is carrying. */
function Flight({ req, onEnd }: { req: FlightRequest; onEnd: () => void }) {
  const wrap = useRef<HTMLDivElement>(null)
  const size = Math.min(230, Math.max(130, window.innerWidth * 0.18))

  useEffect(() => {
    const el = wrap.current
    if (!el) return onEnd()
    // A bowed arc rather than a straight line, so the flight reads as flight.
    const mid = {
      x: (req.from.x + req.to.x) / 2,
      y: Math.min(req.from.y, req.to.y) - req.lift,
    }
    sfx.whoosh()
    const tl = gsap.timeline({ onComplete: onEnd })
    tl.set(el, { x: req.from.x, y: req.from.y, xPercent: -50, yPercent: -50, scale: 0.55, opacity: 0 })
      .to(el, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(2)' })
      .to(
        el,
        {
          duration: req.seconds,
          ease: 'power1.inOut',
          motionPath: {
            path: [req.from, mid, req.to],
            curviness: 1.4,
            autoRotate: false,
          },
        },
        '<0.05',
      )
      // A soft bank into the turn: Ollie tips with the curve instead of spinning.
      .to(el, { rotation: req.flip ? 8 : -8, duration: req.seconds * 0.45, ease: 'sine.inOut', yoyo: true, repeat: 1 }, '<')
      .to(el, { scale: 0.4, opacity: 0, duration: 0.35, ease: 'power2.in' })
      .add(() => sfx.sparkle(), '<')
    return () => {
      tl.kill()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [req.id])

  const bit = req.carry ? BIT_BY_ID[req.carry] : undefined

  return (
    <div ref={wrap} className="absolute left-0 top-0" style={{ transform: 'scale(0)' }}>
      <div style={{ transform: req.flip ? 'scaleX(-1)' : undefined }}>
        <FlyingOllie size={size} flapping />
      </div>
      {bit && (
        // The Bit swings gently in Ollie's claws.
        <div className="absolute left-1/2 -translate-x-1/2" style={{ top: size * 0.62 }}>
          <div className="animate-swing">
            <BitIcon size={size * 0.34} color={bit.color} />
            <span className="absolute inset-0 grid place-items-center" style={{ fontSize: size * 0.15 }} aria-hidden>
              {bit.emoji}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Rendered once, in App. Every Ollie flight in the app passes through here, so
 * there is exactly one Ollie in the air and one place to tune how she flies.
 */
export function OllieFlightLayer() {
  const [flights, setFlights] = useState<FlightRequest[]>([])
  useEffect(() => ollieFlight.onFlight((req) => setFlights((f) => [...f, req])), [])
  if (!flights.length) return null
  return (
    <div className="pointer-events-none fixed inset-0 z-[96] overflow-hidden" aria-hidden>
      {flights.map((f) => (
        <Flight
          key={f.id}
          req={f}
          onEnd={() => {
            setFlights((all) => all.filter((x) => x.id !== f.id))
            f.done()
          }}
        />
      ))}
    </div>
  )
}
