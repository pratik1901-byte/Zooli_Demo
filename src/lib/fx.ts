import confetti from 'canvas-confetti'

export type RewardKind = 'spark' | 'zing'

type FlyRequest = { id: number; kind: RewardKind; from: { x: number; y: number }; count: number; done: () => void }
type Listener = (r: FlyRequest) => void

let listeners: Listener[] = []
let nextId = 1

export const fx = {
  onFly(l: Listener) {
    listeners.push(l)
    return () => {
      listeners = listeners.filter((x) => x !== l)
    }
  },
  /** Fly Sparks or Zings from a screen point to their HUD counter. Resolves when they land. */
  fly(kind: RewardKind, from: { x: number; y: number }, count = 5) {
    return new Promise<void>((resolve) => {
      if (!listeners.length) return resolve()
      const req = { id: nextId++, kind, from, count, done: resolve }
      listeners.forEach((l) => l(req))
    })
  },
}

const PALETTE = ['#ffc21a', '#ff5c75', '#33aaf0', '#58b947', '#ff8a3d', '#c9a8f2']

export function burstConfetti(origin = { x: 0.5, y: 0.5 }, power = 1) {
  confetti({
    particleCount: Math.round(90 * power),
    spread: 80,
    startVelocity: 42 * power,
    origin,
    colors: PALETTE,
    scalar: 1.1,
    ticks: 220,
    zIndex: 90,
  })
}

export function starBurst(origin = { x: 0.5, y: 0.5 }) {
  confetti({
    particleCount: 26,
    spread: 360,
    startVelocity: 28,
    origin,
    shapes: ['star'],
    colors: ['#ffd54f', '#ffc21a', '#fff1b8'],
    scalar: 1.6,
    gravity: 0.6,
    ticks: 160,
    zIndex: 90,
  })
}

export function celebrationRain() {
  const end = Date.now() + 1600
  const frame = () => {
    confetti({ particleCount: 5, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors: PALETTE, zIndex: 90 })
    confetti({ particleCount: 5, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors: PALETTE, zIndex: 90 })
    if (Date.now() < end) requestAnimationFrame(frame)
  }
  frame()
}

export function pointOf(el: Element | null | undefined) {
  if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}

// ---- Scene transitions ----
type WingListener = (onCovered: () => void) => void
let wingListeners: WingListener[] = []
type TeleportListener = (onCovered: () => void) => void
let teleportListeners: TeleportListener[] = []

/**
 * Scene transitions, rendered once in App and asked for from anywhere.
 *
 * Both take an `onCovered` callback and call it at the moment the screen is
 * fully hidden, so the switch underneath is never seen. With no listener
 * mounted they fall straight through to the callback, so navigation still
 * works (tests, reduced motion, a screen rendered on its own).
 */
export const sceneFx = {
  onWing(l: WingListener) {
    wingListeners.push(l)
    return () => {
      wingListeners = wingListeners.filter((x) => x !== l)
    }
  },
  /** Ollie's wing sweeps across and wipes the scene away. */
  wing(onCovered: () => void) {
    if (!wingListeners.length) return onCovered()
    wingListeners.forEach((l) => l(onCovered))
  },

  onTeleport(l: TeleportListener) {
    teleportListeners.push(l)
    return () => {
      teleportListeners = teleportListeners.filter((x) => x !== l)
    }
  },
  /** The magic circle gathers the child up and sets them down somewhere new. */
  teleport(onCovered: () => void) {
    if (!teleportListeners.length) return onCovered()
    teleportListeners.forEach((l) => l(onCovered))
  },
}
