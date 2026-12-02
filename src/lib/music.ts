/**
 * Zooli's original generative score — synthesised live with Web Audio.
 * Soft strings, piano arpeggios, a celesta motif, a breathy flute, a hushed choir pad,
 * magical sparkles and a little forest ambience. Composed for this demo (D major / Lydian colour),
 * deliberately gentle and never loud.
 */

const BPM = 66
const BEAT = 60 / BPM
const BAR = BEAT * 4

const midi = (n: number) => 440 * Math.pow(2, (n - 69) / 12)
// Note helpers (MIDI numbers)
const N: Record<string, number> = {
  B2: 47, D3: 50, E3: 52, 'F#3': 54, G2: 43, A2: 45, A3: 57, B3: 59,
  D4: 62, E4: 64, 'F#4': 66, G4: 67, A4: 69, B4: 71, 'C#5': 73, D5: 74, E5: 76, 'F#5': 78, G5: 79, A5: 81, B5: 83, 'C#6': 85, D6: 86, E6: 88,
}

type Chord = { bass: number[]; pad: number[]; arp: number[] }
const PROGRESSION: Chord[] = [
  { bass: [N.D3], pad: [N['F#4'], N.A4, N['C#5'], N.E5], arp: [N.D4, N.A4, N['F#5'], N.E5, N['C#5'], N.A4] }, // Dmaj9
  { bass: [N.B2], pad: [N.D4, N['F#4'], N.A4, N.E5], arp: [N.B3, N['F#4'], N.D5, N.E5, N.D5, N['F#4']] }, // Bm11
  { bass: [N.G2], pad: [N.B3, N['F#4'], N.A4, N['C#5']], arp: [N.G4, N.D5, N['F#5'], N['C#6'], N.A5, N.D5] }, // Gmaj9#11
  { bass: [N.A2], pad: [N.E4, N.A4, N.B4, N['C#5']], arp: [N.A3, N.E4, N.B4, N['C#5'], N.E5, N.B4] }, // A6/9 sus
]

// Original celesta motif (beat offsets within the bar → note), two 4-bar phrases.
const MOTIF: [number, number, number][][] = [
  [[0, N.A5, 1.5], [1.5, N['F#5'], 0.5], [2, N.A5, 1], [3, N.D6, 1]],
  [[0, N['C#6'], 1.5], [1.5, N.B5, 0.5], [2, N.A5, 2]],
  [[0, N.B5, 1], [1, N['C#6'], 1], [2, N['F#5'], 2]],
  [[0, N.E5, 1.5], [1.5, N['F#5'], 0.5], [2, N.A5, 2]],
  [[0, N.A5, 1], [1, N.B5, 0.5], [1.5, N.A5, 0.5], [2, N['F#5'], 1], [3, N.A5, 1]],
  [[0, N.D6, 2], [2, N['C#6'], 1], [3, N.B5, 1]],
  [[0, N.A5, 1], [1, N['C#6'], 1], [2, N.E6, 2]],
  [[0, N.D6, 3]],
]
const FLUTE: number[] = [N['F#5'], N.E5, N.D5, N.E5]

class Score {
  private ctx: AudioContext | null = null
  private master!: GainNode
  private music!: GainNode
  private wet!: GainNode
  private dry!: GainNode
  private timer: number | undefined
  private nextBar = 0
  private bar = 0
  private running = false
  private enabled = true
  private ambienceStarted = false

  private ensure() {
    if (this.ctx) return this.ctx
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AC()
    this.ctx = ctx
    this.master = ctx.createGain()
    this.master.gain.value = 0
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -20
    comp.ratio.value = 3
    this.master.connect(comp).connect(ctx.destination)

    this.music = ctx.createGain()
    this.music.gain.value = 1
    this.dry = ctx.createGain()
    this.dry.gain.value = 0.55
    this.wet = ctx.createGain()
    this.wet.gain.value = 0.7
    const verb = ctx.createConvolver()
    verb.buffer = this.impulse(3.8)
    this.music.connect(this.dry).connect(this.master)
    this.music.connect(verb).connect(this.wet).connect(this.master)
    return ctx
  }

  private impulse(seconds: number) {
    const ctx = this.ctx!
    const len = ctx.sampleRate * seconds
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6)
    }
    return buf
  }

  // ---------- Instruments ----------
  private strings(freqs: number[], t: number, dur: number, level = 0.035) {
    const ctx = this.ctx!
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(900, t)
    filter.frequency.linearRampToValueAtTime(1600, t + dur * 0.5)
    filter.frequency.linearRampToValueAtTime(1000, t + dur)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(level, t + 1.4)
    g.gain.setValueAtTime(level, t + dur - 0.2)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 1.8)
    filter.connect(g).connect(this.music)
    for (const f of freqs) {
      for (const det of [-7, 6]) {
        const o = ctx.createOscillator()
        o.type = 'sawtooth'
        o.frequency.value = f
        o.detune.value = det
        o.connect(filter)
        o.start(t)
        o.stop(t + dur + 2)
      }
    }
  }

  private bass(f: number, t: number, dur: number) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    o.type = 'sine'
    o.frequency.value = f
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.07, t + 0.6)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.8)
    o.connect(g).connect(this.music)
    o.start(t)
    o.stop(t + dur + 1)
  }

  private piano(f: number, t: number, level = 0.05) {
    const ctx = this.ctx!
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(level, t + 0.008)
    g.gain.exponentialRampToValueAtTime(level * 0.3, t + 0.4)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2)
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(3200, t)
    lp.frequency.exponentialRampToValueAtTime(900, t + 1.5)
    lp.connect(g).connect(this.music)
    for (const [mult, type, lvl] of [[1, 'triangle', 1], [2, 'sine', 0.35], [3, 'sine', 0.12]] as const) {
      const o = ctx.createOscillator()
      o.type = type
      o.frequency.value = f * mult
      const og = ctx.createGain()
      og.gain.value = lvl
      o.connect(og).connect(lp)
      o.start(t)
      o.stop(t + 2.3)
    }
  }

  private celesta(f: number, t: number, len: number, level = 0.045) {
    const ctx = this.ctx!
    // Bell partials (slightly inharmonic) give the shimmering celesta/chime colour.
    for (const [mult, lvl, decay] of [[1, 1, 1.8 + len], [2.0, 0.35, 1.0], [4.07, 0.12, 0.5], [6.2, 0.05, 0.3]] as const) {
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.value = f * mult
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(level * lvl, t + 0.005)
      g.gain.exponentialRampToValueAtTime(0.0001, t + decay)
      o.connect(g).connect(this.music)
      o.start(t)
      o.stop(t + decay + 0.1)
    }
  }

  private flute(f: number, t: number, dur: number) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    o.type = 'sine'
    o.frequency.value = f
    const vib = ctx.createOscillator()
    vib.frequency.value = 5
    const vibG = ctx.createGain()
    vibG.gain.setValueAtTime(0, t)
    vibG.gain.linearRampToValueAtTime(f * 0.006, t + 0.8)
    vib.connect(vibG).connect(o.frequency)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.03, t + 0.35)
    g.gain.setValueAtTime(0.03, t + dur - 0.3)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.4)
    o.connect(g).connect(this.music)
    // Breath noise
    const nb = this.noise(dur + 0.5)
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = f * 2
    bp.Q.value = 2
    const ng = ctx.createGain()
    ng.gain.setValueAtTime(0.0001, t)
    ng.gain.linearRampToValueAtTime(0.006, t + 0.2)
    ng.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.3)
    nb.connect(bp).connect(ng).connect(this.music)
    ;[o, vib, nb].forEach((n) => {
      n.start(t)
      n.stop(t + dur + 0.6)
    })
  }

  private choir(freqs: number[], t: number, dur: number) {
    const ctx = this.ctx!
    const out = ctx.createGain()
    out.gain.setValueAtTime(0.0001, t)
    out.gain.linearRampToValueAtTime(0.022, t + 2)
    out.gain.exponentialRampToValueAtTime(0.0001, t + dur + 2)
    // "Aah" formants
    for (const [fq, q] of [[750, 6], [1150, 8], [2600, 10]] as const) {
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = fq
      bp.Q.value = q
      bp.connect(out)
      for (const f of freqs) {
        const o = ctx.createOscillator()
        o.type = 'sawtooth'
        o.frequency.value = f
        o.detune.value = (Math.random() - 0.5) * 14
        o.connect(bp)
        o.start(t)
        o.stop(t + dur + 2.2)
      }
    }
    out.connect(this.music)
  }

  private noise(seconds: number) {
    const ctx = this.ctx!
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
    const d = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < d.length; i++) {
      // Pinkish noise
      last = 0.97 * last + 0.03 * (Math.random() * 2 - 1)
      d[i] = last * 6
    }
    const src = ctx.createBufferSource()
    src.buffer = buf
    return src
  }

  private sparkle(t: number) {
    const base = [N.D6, N.E6, N.A5, N['F#5'] + 12, N.B5 + 12][Math.floor(Math.random() * 5)]
    for (let i = 0; i < 4; i++) this.celesta(midi(base + [0, 7, 12, 4][i]), t + i * 0.07, 0.1, 0.012)
  }

  private ambience() {
    if (this.ambienceStarted) return
    this.ambienceStarted = true
    const ctx = this.ctx!
    // Soft wind through the leaves
    const wind = this.noise(8)
    wind.loop = true
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 450
    const wg = ctx.createGain()
    wg.gain.value = 0.018
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.08
    const lfoG = ctx.createGain()
    lfoG.gain.value = 0.012
    lfo.connect(lfoG).connect(wg.gain)
    wind.connect(lp).connect(wg).connect(this.master)
    wind.start()
    lfo.start()
  }

  private bird(t: number) {
    const ctx = this.ctx!
    const n = 2 + Math.floor(Math.random() * 3)
    const base = 2400 + Math.random() * 1400
    for (let i = 0; i < n; i++) {
      const s = t + i * 0.13
      const o = ctx.createOscillator()
      o.type = 'sine'
      o.frequency.setValueAtTime(base, s)
      o.frequency.exponentialRampToValueAtTime(base * 1.45, s + 0.06)
      o.frequency.exponentialRampToValueAtTime(base * 1.1, s + 0.1)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, s)
      g.gain.exponentialRampToValueAtTime(0.012, s + 0.015)
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.11)
      const pan = ctx.createStereoPanner()
      pan.pan.value = Math.random() * 1.6 - 0.8
      o.connect(g).connect(pan).connect(this.master)
      o.start(s)
      o.stop(s + 0.15)
    }
  }

  // ---------- Sequencer ----------
  private scheduleBar(t: number) {
    const b = this.bar
    const chord = PROGRESSION[b % 4]
    const cycle = Math.floor(b / 4)

    this.strings(chord.pad.map(midi), t, BAR, cycle === 0 ? 0.026 : 0.034)
    if (b >= 2) chord.bass.forEach((n) => this.bass(midi(n), t, BAR))

    // Piano arpeggio enters on the second cycle
    if (cycle >= 1) {
      const pattern = cycle % 2 ? [0, 1.5, 2, 3] : [0, 0.5, 1.5, 2, 2.5, 3.5]
      pattern.forEach((beat, i) => this.piano(midi(chord.arp[i % chord.arp.length]), t + beat * BEAT, 0.04))
    }
    // Celesta motif on cycles 1–2, then rests, then returns
    if (cycle >= 1 && cycle % 4 !== 3) {
      const phrase = MOTIF[(b - 4) % MOTIF.length] ?? []
      phrase.forEach(([beat, note, len]) => this.celesta(midi(note), t + beat * BEAT, len * BEAT))
    }
    // Flute countermelody and choir from the third cycle
    if (cycle >= 2 && cycle % 2 === 0) this.flute(midi(FLUTE[b % 4]), t + BEAT * 0.5, BAR - BEAT * 0.5)
    if (cycle >= 2) this.choir(chord.pad.slice(0, 3).map((n) => midi(n - 12)), t, BAR)

    // Magic dust and birdsong, sprinkled at random
    if (Math.random() < 0.6) this.sparkle(t + Math.random() * BAR)
    if (Math.random() < 0.35) this.bird(t + Math.random() * BAR)

    this.bar += 1
  }

  private tick = () => {
    const ctx = this.ctx!
    while (this.nextBar < ctx.currentTime + 1.2) {
      this.scheduleBar(this.nextBar)
      this.nextBar += BAR
    }
  }

  start() {
    if (!this.enabled || this.running) return
    const ctx = this.ensure()
    if (ctx.state === 'suspended') void ctx.resume()
    this.running = true
    this.ambience()
    this.nextBar = ctx.currentTime + 0.1
    this.tick()
    this.timer = window.setInterval(this.tick, 300)
    this.master.gain.cancelScheduledValues(ctx.currentTime)
    this.master.gain.setValueAtTime(this.master.gain.value, ctx.currentTime)
    this.master.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 3)
  }

  stop() {
    if (!this.ctx || !this.running) return
    this.running = false
    window.clearInterval(this.timer)
    const now = this.ctx.currentTime
    this.master.gain.cancelScheduledValues(now)
    this.master.gain.setValueAtTime(this.master.gain.value, now)
    this.master.gain.linearRampToValueAtTime(0, now + 1.2)
  }

  setEnabled(on: boolean) {
    this.enabled = on
    if (on) this.start()
    else this.stop()
  }

  /** Lower the music (e.g. while the microphone is recording). */
  duck(on: boolean) {
    if (!this.ctx || !this.running) return
    const now = this.ctx.currentTime
    this.music.gain.cancelScheduledValues(now)
    this.music.gain.setValueAtTime(this.music.gain.value, now)
    this.music.gain.linearRampToValueAtTime(on ? 0.08 : 1, now + 0.4)
  }

  /**
   * The victory song — a short triumphant fanfare for finishing a lesson.
   *
   * Written in the score's own key (D major) so it lands as part of the same
   * music: a rising horn-like call, bell answers, a choir "aah" underneath and
   * a final sparkle. The background score ducks while it plays and comes back
   * on its own, so the celebration never has to fight the soundtrack.
   */
  victory() {
    if (!this.enabled) return
    const ctx = this.ensure()
    if (ctx.state === 'suspended') void ctx.resume()
    const t = ctx.currentTime + 0.06
    const b = 0.26 // a brisk, marchy beat

    // Duck the running score, then let it back up once the fanfare has rung out.
    this.duck(true)
    window.setTimeout(() => this.duck(false), 5200)

    // Call: D – F# – A – D', then a little flourish up to F#'.
    const call: [number, number, number][] = [
      [N.D5, 0, 1],
      [N['F#5'], 1, 1],
      [N.A5, 2, 1],
      [N.D6, 3, 1.6],
      [N['C#6'], 4.8, 0.6],
      [N.D6, 5.4, 0.6],
      [N.E6, 6, 2.2],
    ]
    for (const [note, beat, len] of call) {
      const at = t + beat * b
      this.piano(midi(note), at, 0.075)
      this.celesta(midi(note + 12), at, len * b, 0.05)
    }

    // Answering bells, a third above, half a beat behind.
    ;[N['F#5'], N.A5, N.D6, N['F#5'] + 12].forEach((n, i) => this.celesta(midi(n), t + (1.5 + i) * b, 0.5, 0.03))

    // Chords under the call: D – G – A – D.
    const chords: [number[], number, number][] = [
      [[N.D4, N['F#4'], N.A4], 0, 1.2],
      [[N.G4, N.B4, N.D5], 2, 1.2],
      [[N.E4, N.A4, N['C#5']], 4, 1.2],
      [[N.D4, N['F#4'], N.A4, N.D5], 6, 2.6],
    ]
    for (const [notes, beat, len] of chords) {
      this.strings(notes.map(midi), t + beat * b, len, 0.05)
      this.bass(midi(notes[0] - 24), t + beat * b, len)
    }
    this.choir([N.D4, N['F#4'], N.A4, N.D5].map(midi), t + 5.6 * b, 1.6)

    // Rising sparkle tail, like the confetti going up.
    for (let i = 0; i < 9; i++) this.celesta(midi(N.D5 + [0, 4, 7, 11, 14, 16, 19, 23, 26][i]), t + 7.6 * b + i * 0.055, 0.5, 0.022)
  }

  /** A rising magical swell for cinematic moments. */
  swell() {
    if (!this.ctx || !this.running) return
    const t = this.ctx.currentTime + 0.05
    ;[N.D5, N['F#5'], N.A5, N.D6, N['F#5'] + 12, N.A5 + 12].forEach((n, i) => this.celesta(midi(n), t + i * 0.09, 0.6, 0.03))
    this.strings([N.D4, N.A4, N['F#5'], N.A5].map(midi), t, 3, 0.03)
  }
}

export const music = new Score()
