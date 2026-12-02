# `src/` — the ZOOLI frontend

Eight folders, each with one job. Every folder has its own `README.md`.

```
src/
├── main.tsx        React entry point. Mounts <App> inside the store + MotionConfig.
├── App.tsx         The shell: which screen is showing, the top bar, the overlays.
├── index.css       Tailwind layers, the storybook/wood/parchment looks, keyframes.
│
├── pages/          One file per screen. Start here to find something on screen.
├── features/       Self-contained features: intro video, lessons, Ollie, rewards, Wonder Flight.
├── components/     Shared, reusable UI used by more than one page or feature.
├── data/           Content and tuning: lessons, paths, rewards, teachers. No UI.
├── state/          The single store: progress, rewards, settings, persistence.
├── i18n/           All six languages' strings.
└── lib/            Small helpers: sound, speech, GSAP setup, confetti, storage, a11y.
```

## Which file do I open?

| I want to change… | Open |
|---|---|
| What a screen looks like | `pages/<Screen>.tsx` |
| How many Sparks or Zings something pays | `data/rewards.ts` → `AWARD` |
| Which lesson gives which Bit | `data/rewards.ts` → `BITS` |
| The stops on a learning path | `data/lessons.ts` → `PATHS` |
| A sample lesson's content | `features/lessons/<Lesson>.tsx` |
| A daily Wonder Flight quest | `features/wonderflight/quests.ts` |
| Any visible word | `i18n/strings.ts` |
| What gets saved between visits | `state/store.tsx` → `SAVED_KEYS` |
| The intro video | `features/intro/IntroVideo.tsx` and `public/videos/` |

## Rules of the road

- **Data in, UI out.** Anything a teacher or designer might want to tune lives in
  `data/`, not inside a component.
- **One store.** `state/store.tsx` is the only place progress and rewards change.
  Components dispatch; they never write to local storage themselves.
- **One vocabulary.** Wings, Zings, Sparks, Badges, Bits, Totem. The words
  "stars", "gems" and "streak" do not appear anywhere in the UI.
- **Reduced motion is respected.** GSAP is clamped globally in `lib/gsap.ts`,
  Framer Motion through `MotionConfig reducedMotion="user"` in `main.tsx`, and
  new animations check `lib/a11y.ts`.

See [`../docs/PROJECT-STRUCTURE.md`](../docs/PROJECT-STRUCTURE.md) for the whole
repository and [`../docs/EDITING-GUIDE.md`](../docs/EDITING-GUIDE.md) for
step-by-step recipes.
