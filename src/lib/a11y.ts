import { useEffect, useState } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

/** True when the device asks for reduced motion. Read once, then kept in sync. */
export function prefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia(QUERY).matches
}

/**
 * Reduced-motion preference as React state.
 * New animations use this to shorten or skip movement instead of disabling the feature.
 */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion)
  useEffect(() => {
    if (!window.matchMedia) return
    const m = window.matchMedia(QUERY)
    const on = () => setReduced(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return reduced
}

/** Scale a duration down to almost nothing when reduced motion is on. */
export function motionDuration(seconds: number, reduced = prefersReducedMotion()) {
  return reduced ? Math.min(0.12, seconds) : seconds
}
