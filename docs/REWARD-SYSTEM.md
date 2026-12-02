# ZOOLI reward system

Six rewards, each with one name used everywhere. The generic words "stars",
"gems" and "streak" do not appear in the UI or the code.

| Reward | What it is | Icon | Where it is counted |
|---|---|---|---|
| **Wings** | Consecutive days of learning | A feathered wing | `store.wings` |
| **Zings** | The collectible currency | A sparkling crystal | `store.zings` |
| **Sparks** | Earned by finishing lessons, quizzes and activities | A star | `store.sparks` |
| **Badges** | Special achievements, each earned once | An award badge | `store.badges` |
| **Bits** | Six collectible puzzle pieces | A puzzle piece | `store.bits` |
| **Totem** | The finished collectible, built from all six Bits | A carved totem | `store.totem` |

There is **no other currency**, nothing can be bought with real money, and
nothing can be redeemed.

## Wings

Grown by `growWings()` in `src/state/store.tsx`, on any completed stop or
Wonder Flight.

- First ever day → **1 Wing**
- Same day again → **unchanged** (a second lesson does not inflate the streak)
- The next calendar day → **+1 Wing**
- A missed day → **back to 1**

Wings are never taken away as a punishment, and the UI says "Learn tomorrow to
grow your Wings!" rather than warning about losing them. Three Wings earns the
**Wing Keeper** badge.

## Zings and Sparks

Every payout is in one table, `AWARD` in `src/data/rewards.ts`:

| Event | Sparks | Zings |
|---|---|---|
| A correct quiz answer | 1 | 2 |
| Finishing one stage of a sample lesson | 2 | 4 |
| Finishing a stop on the path | 10 | 20 |
| Finishing a stop with nothing wrong | 15 | 30 |
| Finishing a grade's journey | 25 | 60 |
| Finishing the daily Wonder Flight | 8 | 15 |
| Landing a Bit | +5 | +25 |
| Assembling the Totem | 50 | 150 |

They are added **after** the icons fly into their HUD counters, so the number
the child sees always matches the animation.

## Badges

Ten of them, in `BADGES` / `BADGE_ORDER`:

| Badge | Earned by |
|---|---|
| Garden Friend | Finishing the Pre-KG Shape Garden lesson |
| Lantern Lighter | Finishing the LKG Letter Lanterns lesson |
| Nest Counter | Finishing the UKG Number Nest lesson |
| Shape Explorer | Finishing the Pre-KG journey |
| Letter Hero | Finishing the LKG journey |
| Word Wizard | Finishing the UKG journey |
| Wing Keeper | Reaching a 3-day Wings streak |
| Wonder Explorer | Finishing a Wonder Flight |
| Early Bird | The very first completed stop |
| Totem Keeper | Assembling the Totem |

## Bits and the Totem

Exactly **six** Bits, defined in `BITS` in `src/data/rewards.ts`. Each is tied
to one specific stop, and each is one sixth of the Totem picture
(`src/features/rewards/TotemArt.tsx`, cut into a 3 × 2 grid).

| Bit | Earned at | Totem slot |
|---|---|---|
| 🍃 Leaf | Pre-KG · Shape Garden lesson | top left |
| ☀️ Sun | Pre-KG · journey complete | top middle |
| 🏮 Lantern | LKG · Letter Lanterns lesson | top right |
| 🪶 Feather | LKG · journey complete | bottom left |
| 🥚 Egg | UKG · Number Nest lesson | bottom middle |
| 🌰 Acorn | UKG · journey complete | bottom right |

### The rules

- A Bit from a **sample lesson** requires the quiz threshold:
  **60 %** of its questions answered right on the **first** try
  (`BIT_QUIZ_THRESHOLD`). Below that, the lesson still completes and still pays
  Sparks — Ollie just says "Try this quiz again to win its Bit!" and the stop
  stays replayable.
- A Bit from a **journey** is a milestone and needs no threshold.
- **No duplicates.** `collectBit` ignores a Bit already held, so replaying a
  lesson can never award the same Bit twice.
- **Persisted.** `bits` is in `SAVED_KEYS`, so the collection survives a
  refresh or a reopen.
- Earning a Bit sends **Principal Ollie flying it into the counter** herself
  (`ollieFlight.carryBit`).

### The Totem

When the sixth Bit lands, `totemAssembling` turns on and `TotemReveal` plays:
each piece flies in from its own corner and locks into place, then the finished
tree lights up. The Totem is only actually awarded when that screen is
dismissed, so the moment can never be missed — if the app is closed in between,
the assembly plays on the next visit.

## Where they are shown

| Place | Shows |
|---|---|
| Top bar (every screen) | Sparks · Zings · Wings · Badges · Bits `n/6` |
| Learning path | Wings · Sparks · Badges · Bits strip, plus a Bit marker on the stops that carry one |
| Reward sequence | Sparks lighting up, Zings and Sparks counted out, then the Badge and the Bit |
| My Treasures | All six, with the Wings week, the Badge shelf, the Bits board and the finished Totem |

## Changing the system

1. Edit `src/data/rewards.ts`.
2. Run `npm run check` — it verifies there are still exactly six Bits, that each
   points at a real stop, that no two share a stop, that each grade gives two,
   that the threshold behaves, and that de-duplication holds.
3. Run `npm run build`.
