# ZOOLI — editing guide

Recipes for the changes that come up most. Each one says which files to touch
and how to check the result.

After any change: `npm run check && npm run build`.

---

## 1. Add the introduction video

Put the file at exactly:

```
public/videos/zooli-intro.mp4
```

Nothing else to do. It plays once on the first launch, muted, with a sound
toggle and a Skip button, then cross-fades into the welcome screen. If the file
is missing the app falls back to the built-in cinematic opening, so it is safe
to run without it.

To test it again after it has already played, clear site data for the origin, or
run this in the browser console:

```js
localStorage.removeItem('zooli.save.v2'); location.reload()
```

Details: [`public/videos/README.md`](../public/videos/README.md).

---

## 2. Change what a reward is worth

`src/data/rewards.ts` → `AWARD`:

```ts
export const AWARD = {
  quizAnswer: { sparks: 1, zings: 2 },
  lesson:     { sparks: 10, zings: 20 },
  ...
}
```

One table, used by every screen. Nothing else needs touching.

---

## 3. Move a Bit to a different lesson

`src/data/rewards.ts` → `BITS`:

```ts
{ id: 'leaf', ..., source: { grade: 'prekg', nodeId: 'p-garden' }, slot: { col: 0, row: 0 } }
```

- `source` is the one stop that hands this Bit over. `nodeId` must be an id in
  `PATHS[grade].nodes` in `src/data/lessons.ts`.
- `slot` is its place in the 3 × 2 Totem picture. Keep all six slots distinct.
- `enter` is the direction it flies in from during the Totem assembly.

Then `npm run check` — it will tell you if a Bit points at a stop that does not
exist, if two Bits share a stop or a slot, or if there are no longer six.

---

## 4. Add a fourth sample lesson

1. **Register it.** `src/features/lessons/lessonTypes.ts` → add an entry to
   `SAMPLE_LESSONS` with its grade, path node id, title key, objectives,
   teacher, badge, Bit and accent colours.
2. **Add the id.** `src/data/lessons.ts` → add it to `SampleLessonId`.
3. **Add the stop.** `src/data/lessons.ts` → `PATHS[grade].nodes`:
   ```ts
   { id: 'p-myLesson', type: 'sample', title: 'lessonMyLesson', teacher: 'fox',
     activity: { kind: 'sample', lesson: 'myLesson' } }
   ```
4. **Write the lesson.** Copy `ShapeGarden.tsx` as a starting point. You supply
   four render functions — `learn`, `interact`, `practice`, `quiz` — and
   `LessonShell` handles the Introduction and Reward stages, the stage trail,
   the transitions and the per-stage Spark.
5. **Export it.** `src/features/lessons/index.ts`.
6. **Render it.** `src/pages/Lesson.tsx` → the `a.kind === 'sample'` branch.
7. **Add its strings.** `src/i18n/strings.ts`, English first.

The interactive parts in `interactions.tsx` are reusable:

| Component | For |
|---|---|
| `TapToLearn` | A row of things to tap and hear. Opens the way on once all have been heard |
| `Sorter` | Pieces into holes — tap-then-tap **or** drag. Used for shapes and for egg clutches |
| `PairMatcher` | Two rows that belong together. Used for upper/lower case and picture-to-letter |
| `Instruction`, `DoneButton` | The one-line instruction and the "Next" button |

Add a check to `src/state/__checks__/rewards.check.ts` and `npm run check` will
verify your new lesson is reachable and wired to a real Bit.

---

## 5. Add a daily Wonder Flight quest

`src/features/wonderflight/quests.ts` → append to `QUESTS`:

```ts
{
  id: 'volcano',
  topic: 'topicScience',          // one of the nine allowed topics
  emoji: '🌋',
  color: '#e2445c', dark: '#8f1f33',
  title:  { en: 'Mountains that breathe fire' },
  wonder: { en: 'One or two short sentences.' },
  questions: [
    { ask: { en: '…?' },
      options: [{ label: { en: 'Yes' }, emoji: '✅' }, { label: { en: 'No' }, emoji: '❌' }],
      answer: 0,
      why: { en: 'The friendly because…' } },
    // two or three questions in total
  ],
}
```

Every text field is a `Loc`: `{ en: '…' }` is the minimum, and `hi`, `ta`, `te`,
`kn`, `mr` may be added beside it. Missing languages fall back to English.

The daily pick is deterministic — `questForDay('2026-04-01')` always gives the
same quest, so a reload never reshuffles it.

---

## 6. Change the Wonder Flight time limit

The default is five minutes. A grown-up can change it in the app: the ⚙️ button
on the Wonder Flight screen. The bounds are in `src/data/rewards.ts`:

```ts
export const WONDER_DEFAULT_SECONDS = 5 * 60
export const WONDER_MIN_SECONDS = 60
export const WONDER_MAX_SECONDS = 15 * 60
```

The timer is deliberately gentle: when it runs out the child is thanked and
still rewarded for taking part. It never blocks an academic lesson.

---

## 7. Change a word on screen

`src/i18n/strings.ts`. Add the key to `en` first — that is what defines the
`Key` type — then translate it into `hi`, `ta`, `te`, `kn` and `mr`. Anything
missing falls back to English.

Use it with `const { t } = useStore()` and `t('myKey')`. Placeholders:
`t('wingsStreak', { n: 5 })`.

The reward names (Wings, Zings, Sparks, Badges, Bits, Totem) are the same in all
six languages on purpose.

---

## 8. Change how Ollie flies

`src/features/ollie/ollieFlight.ts`:

```ts
ollieFlight.intoLesson()            // guides the child into a classroom
ollieFlight.backToTree()            // leads them home to the magical tree
ollieFlight.carryBit(bit, from)     // flies a new Bit into the HUD counter
ollieFlight.fly({ from, to, lift, seconds, carry })  // anything else
```

Every call returns a promise that resolves when she lands, so you can `await` a
flight before changing screen. `OllieFlightLayer` (mounted once in `App.tsx`)
does the flying with the existing `FlyingOllie` rig and GSAP MotionPath — so
there is one Ollie in the air and one place to tune her arcs.

Under reduced motion, flights resolve immediately and nothing moves.

---

## 9. Add a screen

1. `src/state/store.tsx` → add the name to `Screen`.
2. `src/App.tsx` → add an entry to `VARIANTS` (its enter/exit animation).
3. `src/App.tsx` → render it inside the `AnimatePresence` block.
4. Navigate with `dispatch({ type: 'go', screen: 'yours' })`.

---

## 10. Reset a device's progress

In the app: **My Treasures → "Start the collection again"** (it asks first).

In code: `clearSave()` from `src/lib/persist.ts`, or
`dispatch({ type: 'reset' })`.

In the console: `localStorage.removeItem('zooli.save.v2')`.

---

## 11. Add something that must survive a refresh

1. Add the field to `State` in `src/state/store.tsx`, with a default in
   `initial`.
2. Add its key to `SAVED_KEYS`.
3. Validate it in `hydrate()` — assume the stored value could be anything.

Never call `localStorage` from a component. `lib/persist.ts` is the only place
progress touches storage, which is what makes "does it persist?" a
one-file question.
