# `data/` — content and tuning

Plain TypeScript. No React, no side effects. This is where a teacher or
designer makes changes without touching a component.

| File | What it holds |
|---|---|
| `rewards.ts` | **The reward system's single source of truth.** `AWARD` (every payout), `BITS` (the six Bits and which stop gives each), `BADGES`, `BADGE_ORDER`, `BIT_QUIZ_THRESHOLD`, the Wonder Flight time limits |
| `lessons.ts` | `PATHS` (the stops on each grade's path), the activity and node types, `TRACES` (finger-tracing shapes), `GRADES`, and the `BadgeId` / `BitId` id lists |
| `teachers.ts` | The animal teachers: name, subject, colour, portrait and classroom art |

## The two files do not import each other

`lessons.ts` owns the plain id unions (`Grade`, `BadgeId`, `BitId`,
`SampleLessonId`). `rewards.ts` imports from `lessons.ts` and adds the rich
tables. Keep that direction — it is what stops the two from forming a cycle.

## Common edits

**Make a quiz answer worth more:** `rewards.ts` → `AWARD.quizAnswer`.

**Move a Bit to a different stop:** `rewards.ts` → `BITS[].source`. Then run
`npm run check` — it verifies every Bit still points at a real stop, that no two
Bits share a stop, and that there are still exactly six.

**Add a stop to a path:** `lessons.ts` → `PATHS[grade].nodes`. Array order is
map order; keep the `badge` treasure chest last.

**Change how strict the Bit quiz is:** `rewards.ts` → `BIT_QUIZ_THRESHOLD` —
the share of quiz questions answered right on the first try, `0.6` by default.
