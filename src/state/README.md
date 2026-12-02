# `state/` — the one store

`store.tsx` is a single `useReducer` behind a React context. Everything the
child earns or chooses lives here, and nothing else in the app writes to
storage.

## The shape

| Field | Meaning |
|---|---|
| `sparks` | **Sparks** — earned from lessons, quizzes and activities |
| `zings` | **Zings** — the collectible currency (never bought, never redeemed) |
| `wings` | **Wings** — consecutive days of learning |
| `lastLearnedOn` | The last day something was completed, as `YYYY-MM-DD` |
| `badges` | **Badges** — achievements, each added once |
| `bits` | **Bits** — the collected pieces, never duplicated |
| `totem`, `totemAssembling` | Whether the **Totem** is built, and whether its animation should play |
| `done` | How many stops are complete per grade |
| `questDoneOn`, `questSeconds` | Wonder Flight: the last completed day, and the parent-set time limit |
| `intro` | Whether the introduction video still needs to play |

## The rules worth knowing

- **Wings** (`growWings`): same day → unchanged; the next day → +1; a gap →
  back to 1. Wings are never taken away as a punishment.
- **Bits** (`collectBit`): a Bit already held is ignored, so replaying a lesson
  can never hand out a duplicate.
- **Totem** (`totemBuilt`): the Totem is awarded when the assembly animation is
  dismissed, so the moment cannot be missed — even if the app was closed
  between earning the sixth Bit and seeing it.
- **Sparks and Zings** from a lesson are added by the reward sequence *after*
  they fly into the counter, not when the lesson ends.

## Persistence

`SAVED_KEYS` lists exactly what survives a refresh; it is written through
`lib/persist.ts` to `localStorage` under `zooli.save.v2`. `screen`, `reward` and
`activeNode` are deliberately **not** saved — a reload returns to the welcome
screen with every reward intact. `hydrate()` validates everything it reads, so a
corrupted or hand-edited save cannot break the app.

## `__checks__/`

`npm run check` runs `__checks__/rewards.check.ts`: the Wings rules, Bit
de-duplication, the quiz threshold, the sample-lesson wiring and the daily quest
pick. Run it after any change in `data/rewards.ts` or `data/lessons.ts`.
