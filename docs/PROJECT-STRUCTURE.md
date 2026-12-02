# ZOOLI — project structure

A map of every folder, and what you open to change a given thing.

## The repository

```
Zooli frontend demo v2/
├── index.html                  Page shell: fonts, favicon, the #root div
├── package.json                Scripts: dev, build, preview, typecheck, check
├── vite.config.ts              Vite + React + the server-side speech-to-text proxy
├── tailwind.config.js          The ZOOLI palette (bark, leaf, sun, berry, sky, wisteria, cream)
├── tsconfig.json               Strict TypeScript, unused locals and parameters are errors
├── .env / .env.example         Server-side secrets. Never imported by client code
│
├── docs/                       ← you are here
│   ├── PROJECT-STRUCTURE.md    This map
│   ├── EDITING-GUIDE.md        Step-by-step recipes for the usual changes
│   └── REWARD-SYSTEM.md        Wings, Zings, Sparks, Badges, Bits, Totem
│
├── scripts/
│   └── check.mjs               Runs the reward-logic checks (npm run check)
│
├── server/
│   └── sttProxy.ts             Vite plugin: /api/stt → Sarvam. Holds the API key server side
│
├── public/
│   ├── videos/                 ← THE INTRO VIDEO GOES HERE (see its README)
│   │   └── zooli-intro.mp4     The exact filename the app looks for
│   └── assets/
│       ├── portraits/          Round character portraits (ollie, fox, dolphin, …)
│       └── scenes/             Classroom and world backdrops
│
└── src/                        The app. Every subfolder has its own README.
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── pages/                  One file per screen
    ├── features/               intro · lessons · ollie · rewards · wonderflight
    ├── components/             Shared UI
    ├── data/                   Content and tuning (no UI)
    ├── state/                  The single store + its logic checks
    ├── i18n/                   Six languages
    ├── lib/                    Sound, GSAP, confetti, storage, accessibility
    └── config/                 Client-safe settings
```

## How a screen is put together

```
main.tsx
  └── StoreProvider              all progress and rewards
      └── App.tsx
          ├── <one page>         chosen by store.screen
          ├── TopBar             the HUD: Sparks · Zings · Wings · Badges · Bits
          ├── RewardSequence     the celebration after a lesson
          ├── TotemReveal        when the sixth Bit lands
          ├── FlyLayer           rewards flying into their counters
          ├── OllieFlightLayer   Principal Ollie in flight
          ├── WingSweep          the wing transition between scenes
          └── IntroVideo         first launch only, above everything
```

## Where things live

| Thing | File |
|---|---|
| Which screen is showing | `src/App.tsx`, `src/state/store.tsx` → `Screen` |
| The intro video player | `src/features/intro/IntroVideo.tsx` |
| The intro video file | `public/videos/zooli-intro.mp4` |
| Reward payouts | `src/data/rewards.ts` → `AWARD` |
| The six Bits | `src/data/rewards.ts` → `BITS` |
| Badges | `src/data/rewards.ts` → `BADGES`, `BADGE_ORDER` |
| The Wings streak rule | `src/state/store.tsx` → `growWings` |
| The Totem picture | `src/features/rewards/TotemArt.tsx` |
| Learning path stops | `src/data/lessons.ts` → `PATHS` |
| Sample lesson content | `src/features/lessons/<Lesson>.tsx` |
| The six-stage lesson frame | `src/features/lessons/LessonShell.tsx` |
| Daily quests | `src/features/wonderflight/quests.ts` |
| The Wonder Flight screen | `src/features/wonderflight/WonderFlight.tsx` |
| My Treasures | `src/pages/Rewards.tsx` |
| Ollie's flight paths | `src/features/ollie/ollieFlight.ts` |
| Any visible text | `src/i18n/strings.ts` |
| What persists | `src/state/store.tsx` → `SAVED_KEYS` |
| Colours and fonts | `tailwind.config.js`, `src/index.css` |

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Dev server on <http://localhost:5173> |
| `npm run build` | Typecheck, then build to `dist/` |
| `npm run preview` | Serve the built `dist/` |
| `npm run typecheck` | TypeScript only |
| `npm run check` | The reward-logic checks (Wings, Bits, thresholds, quests, paths) |
