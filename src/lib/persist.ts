/**
 * Local persistence for everything the child earns.
 *
 * Only this module touches localStorage for progress, so there is exactly one
 * place to look when something does not survive a refresh. Every call is
 * wrapped in try/catch: private windows and blocked site data must not break
 * the app, they just mean nothing is remembered.
 */

const KEY = 'zooli.save.v2'

export function loadSave<T>(): Partial<T> | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? (parsed as Partial<T>) : null
  } catch {
    return null
  }
}

export function writeSave(data: unknown) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    /* storage unavailable — progress lives for this session only */
  }
}

/**
 * The language remembered by earlier builds, which saved only that.
 * Kept so an existing install does not lose its language choice.
 */
export function loadLegacyLang(): string | null {
  try {
    return localStorage.getItem('zooli.lang')
  } catch {
    return null
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

// ---- Day helpers (used by the Wings streak and the daily Wonder Flight) ----

/** Today as `YYYY-MM-DD` in the child's own timezone. */
export function today(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Whole days between two `YYYY-MM-DD` stamps (b − a). */
export function daysBetween(a: string, b: string) {
  const pa = Date.parse(`${a}T00:00:00`)
  const pb = Date.parse(`${b}T00:00:00`)
  if (Number.isNaN(pa) || Number.isNaN(pb)) return NaN
  return Math.round((pb - pa) / 86_400_000)
}
