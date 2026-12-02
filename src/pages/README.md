# `pages/` — one file per screen

`App.tsx` picks exactly one of these based on `store.screen`. If you can see it
on screen and it fills the window, it starts in this folder.

| Screen value | File | What it is |
|---|---|---|
| `intro` | `Welcome.tsx` | Tap-to-enter, the cinematic opening, Ollie's greeting, name + class setup |
| — | `ProfileSetup.tsx` | The name and class steps, used by `Welcome.tsx` |
| `world` | `World.tsx` | The magical tree hub: classrooms around the tree, plus the Wonder Flight door |
| `path` | `LearningPathPage.tsx` | The winding learning path, class tabs, Wings/Sparks/Badges/Bits strip |
| `activity` | `Lesson.tsx` | Whatever the chosen stop is: a trace, a quiz, learn cards, or a sample lesson |
| `treasure` | `Rewards.tsx` | **My Treasures** — the collection room |
| `wonder` | — | Rendered from `features/wonderflight/WonderFlight.tsx` |

`Quiz.tsx` is not a screen. It exports `QuizRunner`, the shared quiz engine used
by path stops **and** by all three sample lessons, and it reports first-try
accuracy so the Bit threshold can be checked.

## Adding a screen

1. Add its name to `Screen` in `state/store.tsx`.
2. Add an entry to `VARIANTS` in `App.tsx` (the enter/exit animation).
3. Render it in the `AnimatePresence` block in `App.tsx`.
4. Navigate to it with `dispatch({ type: 'go', screen: 'yours' })`.
