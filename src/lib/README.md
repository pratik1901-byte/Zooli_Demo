# `lib/` — small helpers

No React components. Each file does one thing.

| File | What it does |
|---|---|
| `persist.ts` | **The only** place progress touches `localStorage`. Also `today()` and `daysBetween()`, used by the Wings streak and the daily quest |
| `a11y.ts` | `prefersReducedMotion()`, `useReducedMotion()`, `motionDuration()` |
| `gsap.ts` | Registers `MotionPathPlugin` and `useGSAP`, and clamps GSAP globally under reduced motion. **Import GSAP from here, never from `gsap` directly** |
| `fx.ts` | Confetti bursts, star bursts, the reward fly bus (`fx.fly`), and the wing-sweep scene transition (`sceneFx.wing`) |
| `sound.ts` | `sfx` (tap, pop, correct, gentle, coin, sparkle, whoosh, fanfare, trace) — built on Web Audio, so there are no audio files to ship. No text-to-speech: Ollie never talks |
| `music.ts` | The generated background score |
| `stt.ts` | `useSpeechInput` and `transcribe` — records audio and posts it to the server-side Sarvam proxy |
| `ollie.ts` | Ollie's mic mood bus: listening / thinking / happy / encouraging |
| `answers.ts` | Maps a typed or spoken question to one of Ollie's canned answers |

## Speech-to-text and API keys

The Sarvam API key never reaches the browser. `stt.ts` posts audio to
`/api/stt`, which is handled by `server/sttProxy.ts` — a Vite plugin that reads
the key from `.env` on the server side. `src/config/stt.ts` holds only the
settings that are safe for the client to see.

## Reduced motion

Three layers, all already wired:

1. `gsap.ts` clamps the global GSAP timeline when the OS asks for reduced motion.
2. `main.tsx` wraps the app in `MotionConfig reducedMotion="user"` for Framer Motion.
3. `index.css` neutralises CSS keyframe animations in a media query.

New animation code should also check `a11y.ts` when it schedules movement itself
— `ollieFlight` does this and resolves its flights instantly instead of flying.
