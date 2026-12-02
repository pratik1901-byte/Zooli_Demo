import type { BitId } from '../../data/lessons'
import { prefersReducedMotion } from '../../lib/a11y'

export type Point = { x: number; y: number }

export type FlightRequest = {
  id: number
  from: Point
  to: Point
  /** How high the arc bows above the straight line, in pixels. */
  lift: number
  seconds: number
  /** A Bit Ollie carries in her claws along the way. */
  carry?: BitId
  /** Mirror Ollie so she always faces her direction of travel. */
  flip: boolean
  done: () => void
}

type Listener = (r: FlightRequest) => void

let listeners: Listener[] = []
let nextId = 1

function centre(): Point {
  return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
}

/** Where Ollie perches on the learning path and world screens. */
function homePerch(): Point {
  return { x: Math.min(140, window.innerWidth * 0.18), y: window.innerHeight - 120 }
}

/** The magical tree at the heart of the world. */
function treeHeart(): Point {
  return { x: window.innerWidth / 2, y: window.innerHeight * 0.44 }
}

/**
 * Principal Ollie's flight bus.
 *
 * Screens ask for a flight and await it; `OllieFlightLayer` (mounted once in App)
 * does the flying with the existing `FlyingOllie` rig and GSAP MotionPath.
 * With reduced motion on, every flight resolves at once and nothing moves —
 * the navigation still happens, it just happens instantly.
 */
export const ollieFlight = {
  onFlight(l: Listener) {
    listeners.push(l)
    return () => {
      listeners = listeners.filter((x) => x !== l)
    }
  },

  /** Fly Ollie from one screen point to another. Resolves when she lands. */
  fly(opts: { from?: Point; to?: Point; lift?: number; seconds?: number; carry?: BitId }) {
    const from = opts.from ?? homePerch()
    const to = opts.to ?? centre()
    if (prefersReducedMotion() || !listeners.length) return Promise.resolve()
    return new Promise<void>((resolve) => {
      const req: FlightRequest = {
        id: nextId++,
        from,
        to,
        lift: opts.lift ?? Math.max(120, Math.abs(to.x - from.x) * 0.35),
        seconds: opts.seconds ?? 2.1,
        carry: opts.carry,
        flip: to.x < from.x,
        done: resolve,
      }
      listeners.forEach((l) => l(req))
    })
  },

  /** Ollie guides the child into a classroom or lesson. */
  intoLesson() {
    return this.fly({ from: homePerch(), to: { x: window.innerWidth + 200, y: window.innerHeight * 0.3 }, seconds: 1.8 })
  },

  /** Ollie leads the child back to the central magical tree. */
  backToTree() {
    return this.fly({ from: { x: -200, y: window.innerHeight * 0.35 }, to: treeHeart(), seconds: 2.0 })
  },

  /** Ollie flies a freshly earned Bit into the collection counter. */
  carryBit(bit: BitId, from?: Point) {
    const hud = document.querySelector('[data-hud="bit"]')?.getBoundingClientRect()
    const to = hud ? { x: hud.left + hud.width / 2, y: hud.top + hud.height / 2 } : { x: window.innerWidth - 90, y: 70 }
    return this.fly({ from: from ?? centre(), to, carry: bit, seconds: 2.4, lift: 180 })
  },
}

export { centre as flightCentre, homePerch, treeHeart }
