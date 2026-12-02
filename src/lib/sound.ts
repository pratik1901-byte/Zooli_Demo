// Tiny Web Audio synth so the demo needs no audio files.
let ctx: AudioContext | null = null
let enabled = true

export function setSoundEnabled(on: boolean) {
  enabled = on
}

function ac() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    ctx = new AC()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = 'sine', gain = 0.18, slideTo?: number) {
  const c = ac()
  const t0 = c.currentTime + start
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t0)
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  o.connect(g).connect(c.destination)
  o.start(t0)
  o.stop(t0 + dur + 0.05)
}

function play(fn: () => void) {
  if (!enabled) return
  try {
    fn()
  } catch {
    /* audio unavailable */
  }
}

export const sfx = {
  tap: () => play(() => tone(660, 0, 0.09, 'sine', 0.12, 990)),
  pop: () => play(() => tone(420, 0, 0.12, 'triangle', 0.14, 880)),
  correct: () =>
    play(() => {
      ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.08, 0.28, 'triangle', 0.16))
      tone(1318.5, 0.34, 0.4, 'sine', 0.08)
    }),
  gentle: () =>
    play(() => {
      tone(392, 0, 0.22, 'sine', 0.1)
      tone(349.23, 0.16, 0.3, 'sine', 0.09)
    }),
  coin: () =>
    play(() => {
      tone(987.77, 0, 0.08, 'square', 0.05)
      tone(1318.5, 0.07, 0.22, 'square', 0.05)
    }),
  sparkle: () =>
    play(() => {
      for (let i = 0; i < 5; i++) tone(1800 + Math.random() * 1600, i * 0.05, 0.12, 'sine', 0.04)
    }),
  whoosh: () =>
    play(() => {
      const c = ac()
      const len = 0.6
      const buf = c.createBuffer(1, c.sampleRate * len, c.sampleRate)
      const d = buf.getChannelData(0)
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
      const src = c.createBufferSource()
      src.buffer = buf
      const f = c.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.setValueAtTime(300, c.currentTime)
      f.frequency.exponentialRampToValueAtTime(2400, c.currentTime + len)
      const g = c.createGain()
      g.gain.value = 0.25
      src.connect(f).connect(g).connect(c.destination)
      src.start()
    }),
  fanfare: () =>
    play(() => {
      const seq = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5]
      seq.forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.15))
      ;[523.25, 659.25, 783.99, 1046.5].forEach((f) => tone(f, 0.75, 0.9, 'sine', 0.09))
    }),
  trace: () => play(() => tone(880 + Math.random() * 400, 0, 0.05, 'sine', 0.035)),
}
