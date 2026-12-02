# ZOOLI — Magical Preschool Learning World

A frontend experience for ZOOLI, the magical learning world for **Pre-KG, LKG
and UKG**, with Principal Ollie as the child's guide.

> **New here?** [`docs/PROJECT-STRUCTURE.md`](docs/PROJECT-STRUCTURE.md) is the
> map. [`docs/EDITING-GUIDE.md`](docs/EDITING-GUIDE.md) has step-by-step recipes
> for the usual changes. Every folder under `src/` also has its own `README.md`.

---

## Run it

```bash
npm install
cp .env.example .env        # then set SARVAM_API_KEY (server side only)
npm run dev                 # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Typecheck, then build to `dist/` |
| `npm run preview` | Serve the built app (http://localhost:4173) |
| `npm run typecheck` | TypeScript only |
| `npm run check` | Reward-logic checks: Wings, Bits, thresholds, quests, paths |

The speech proxy runs on both `dev` and `preview`.

### ▶ The introduction video

Drop the finished video at **`public/videos/zooli-intro.mp4`** — that exact
path. It plays once on the first launch and needs no other setup. **If it is
missing the app runs normally** and uses the built-in cinematic opening, so you
can develop without it. See [`public/videos/README.md`](public/videos/README.md).

---

## What a child does

1. **Introduction video** (first launch only). Starts muted — browsers block
   autoplay with sound — with a big sound toggle and a Skip button. When it ends
   it cross-fades straight into Ollie's welcome. The video carries its own
   opening, so the in-app cinematic opening is **not** replayed afterwards.
2. **Ollie's welcome.** She greets the child, who gives their name by typing
   **or speaking** (Sarvam speech-to-text).
3. **Class select.** Pre-KG / LKG / UKG, then a wing sweep into the magical tree
   world.
4. **Tree world.** Classrooms around the tree, each run by an animal teacher.
   The regional-language classroom follows the chosen language. Off to one side
   is the door to **Ollie's Wonder Flight**.
5. **Learning path.** A winding trail with class tabs, a Wings/Sparks/Badges/Bits
   strip, and a Bit marker on the stops that carry one. Completed stops glow,
   the current one pulses, locked ones are muted. After a lesson the child's
   token travels along the trail (GSAP MotionPath).
6. **Lessons.** In the teacher's own classroom. Finger tracing, flashcards,
   quizzes, the treasure chest — and the three **sample lessons** below.
7. **Quizzes.** Answer by tapping **or saying the answer** in any of the six
   languages. A wrong answer gets a gentle hint and an unlimited retry.
8. **Rewards.** A GSAP-choreographed celebration: Sparks light up, Sparks and
   Zings fly into the HUD, then the Badge and the Bit are revealed.
9. **My Treasures.** The collection room: Wings, Zings, Sparks, Badges, the
   six-piece Bits board and the finished Totem.

---

## The reward system

One name per reward, used everywhere. Full reference:
[`docs/REWARD-SYSTEM.md`](docs/REWARD-SYSTEM.md).

| Reward | What it is |
|---|---|
| **Wings** | Consecutive days of learning |
| **Zings** | The collectible currency |
| **Sparks** | Earned by finishing lessons, quizzes and activities |
| **Badges** | Special achievements |
| **Bits** | Six collectible puzzle pieces, one per designated milestone |
| **Totem** | The finished collectible, assembled from all six Bits |

It is functional, not decorative: every number is earned, de-duplicated,
validated and saved to the device. No real-money purchases, no redemption, no
other currency.

Tuning lives in one table — `AWARD` and `BITS` in
[`src/data/rewards.ts`](src/data/rewards.ts).

---

## The three sample lessons

Each walks the full cycle **Introduction → Learn → Interact → Practice → Quiz →
Reward**, framed by [`LessonShell`](src/features/lessons/LessonShell.tsx).

| Class | Lesson | What the child does |
|---|---|---|
| **Pre-KG** | 🌼 **Shape Garden** | Tap shape flowers to hear their names; drop circles, squares and triangles into matching flower beds (tap-then-tap or drag); trace each shape with a finger; a three-question shape quiz |
| **LKG** | 🏮 **Letter Lanterns** | Light lanterns to hear each letter and its word; match big letters to small ones; match pictures to their beginning letter; trace the letter A; a three-question quiz |
| **UKG** | 🪺 **Number Nest** | Count eggs in nests; see 2 + 3 as two clutches joining; sort clutches into numbered nests; finish three number patterns; a counting, addition and pattern quiz |

Each lesson awards Sparks per stage, a Badge, and its **Bit** — the Bit only
once 60 % of the quiz is answered right on the first try. Below that the lesson
still completes and still pays Sparks, and Ollie invites the child back to try
the quiz again. Nothing is ever lost or taken away for a wrong answer.

---

## Ollie's Wonder Flight

A daily discovery quest, deliberately separate from the academic path. One
curated wonder a day across nature, animals, space, science, art, good habits,
everyday things, our earth and fun facts, with a short two- or three-question
activity.

- A **five-minute** default time limit, adjustable by a grown-up (the ⚙️ button)
  between 1 and 15 minutes.
- The timer is gentle: when it runs out the child is thanked and still rewarded
  for taking part.
- Completion is saved per day, so tomorrow brings a new wonder.
- **It never gates a lesson.** No feed, no infinite scroll, no ads, no
  purchases, no pressure mechanics.

Content: [`src/features/wonderflight/quests.ts`](src/features/wonderflight/quests.ts).

---

## Principal Ollie's flights

The existing `FlyingOllie` rig and GSAP MotionPath, driven through one bus so
there is only ever one Ollie in the air:

```ts
ollieFlight.intoLesson()          // guides the child into a classroom
ollieFlight.backToTree()          // leads them home to the magical tree
ollieFlight.carryBit(bit, from)   // flies a new Bit into the collection
```

Each call returns a promise that resolves when she lands. Under reduced motion
they resolve instantly and nothing moves. Her existing wing-sweep transition,
blinking, gaze-follow and speech moods are unchanged.

---

## Architecture

```
src/
├── pages/        One file per screen
├── features/     intro · lessons · ollie · rewards · wonderflight
├── components/   Shared UI (Ollie, icons, quiz card, tracing, path, HUD, …)
├── data/         Content and tuning — lessons, paths, rewards, teachers
├── state/        The single store: progress, rewards, settings, persistence
├── i18n/         en · hi · ta · te · kn · mr
└── lib/          Sound, music, GSAP, confetti, speech-to-text, storage, a11y
```

| File | What it is |
|---|---|
| `server/sttProxy.ts` | Sarvam speech-to-text proxy (Vite dev + preview middleware). Holds the API key |
| `src/config/stt.ts` | `STT_CONFIG`: language → provider / BCP-47 code / model |
| `src/lib/stt.ts` | Mic capture → 16 kHz WAV → `/api/stt`, with a live level meter |
| `src/lib/ollie.ts` | Ollie's state bus: `stt:start\|processing\|result\|error\|cancel` |
| `src/lib/music.ts` | Original generative score (Web Audio) |
| `src/lib/persist.ts` | The only place progress touches local storage |
| `src/lib/gsap.ts` | GSAP + MotionPath + `useGSAP` registration, reduced-motion clamp |

### Persistence

Progress, rewards, the Wings streak, collected Bits, the Totem, the Wonder
Flight day and the parent's time limit are written to `localStorage` under
`zooli.save.v2`, through `src/lib/persist.ts` alone. `SAVED_KEYS` in the store
lists exactly what is saved; `hydrate()` validates everything it reads, so a
corrupted save cannot break the app. Storage failures (private windows, blocked
site data) are caught — the app simply does not remember.

### Speech-to-text: security

- The browser only calls `POST /api/stt?lang=xx` with WAV audio.
- `server/sttProxy.ts` adds the `api-subscription-key` header and forwards to
  `https://api.sarvam.ai/speech-to-text` (`saaras:v4`).
- `SARVAM_API_KEY` lives only in `.env`, which is git-ignored. It is never
  prefixed `VITE_`, so it is never bundled.
- The proxy validates the language, limits upload size, returns generic error
  codes, and logs details only on the server.

### Ollie's states

Each screen sets a mood: `idle`, `listening`, `thinking`, `happy`,
`excited`, `encouraging` or `celebrating`. Microphone events temporarily
override it through `ollieBus`:

| Event | Ollie's state |
|---|---|
| Mic opens | listening |
| Audio is uploaded | thinking |
| Transcript arrives | happy |

Ollie never speaks aloud: there is no text-to-speech anywhere in the app. All
of her lines are shown as on-screen text.

That contract maps one-to-one to Rive state-machine inputs, so a `.riv` Ollie
can replace the portrait component later without touching the rest of the app.

### Accessibility

- Reduced motion is respected in three layers: GSAP is clamped globally in
  `lib/gsap.ts`, Framer Motion through `MotionConfig reducedMotion="user"`, and
  CSS keyframes in a media query. New animation code checks `lib/a11y.ts`.
- Every interactive element has a label; focus rings are large and high
  contrast.
- Layouts are responsive from phone to desktop, with tap targets sized for
  small hands.

---

## Notes

- Character portraits are cropped from the reference renders
  (`public/assets/portraits`); classroom backdrops use the full scenes.
- The flying, full-body Ollie is an SVG drawn after the reference, because the
  renders have no flight pose.
- The Totem picture ([`TotemArt.tsx`](src/features/rewards/TotemArt.tsx)) is one
  drawing cut into a 3 × 2 grid — each Bit is literally one sixth of it, so
  changing the art changes the puzzle.
- Sound is entirely generated with Web Audio; there are no audio files to ship.
- "Ask Ollie" answers come from a small keyword bank (`src/lib/answers.ts`). An
  AI tutor call slots in there.

| Teacher | Subject |
|---|---|
| Fox | Maths |
| Dolphin | English & stories |
| Deer | Hindi |
| Flamingo | Art |
| Turtle | General learning |
| Lion | Good habits |
| Peacock | Tamil |
| Macaw | Telugu |
| Parakeet | Kannada |
| Swan | Marathi |
