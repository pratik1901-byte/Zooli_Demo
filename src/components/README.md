# `components/` — shared UI

Used by more than one page or feature. Anything used by exactly one feature
belongs in that feature's folder instead.

| File | What it gives you |
|---|---|
| `Icons.tsx` | Every SVG icon: `SparkIcon`, `ZingIcon`, `WingIcon`, `BadgeIcon`, `BitIcon`, `TotemIcon`, `WonderIcon`, plus `NodeGlyph` for the path |
| `Character.tsx` | `Character`, `PrincipalOllie` (blinks, follows the pointer, reacts to speech), `SpeechBubble`, `CharacterReaction`, and the `Mood` type |
| `FlyingOllie.tsx` | Full-body Ollie with a GSAP wing flap — the rig every flight animation reuses |
| `WingSweep.tsx` | Ollie's wing sweeping across the screen to change scene |
| `CinematicOpening.tsx` | The built-in 8-second GSAP opening, used when no intro video is available |
| `RewardSystem.tsx` | `StatsBar` (the HUD), `FlyLayer` (rewards flying into their counters), `RollingNumber` |
| `RewardSequence.tsx` | The full celebration: banner, Sparks, loot, Badge reveal, Bit reveal |
| `LearningPath.tsx` | The winding trail, its stones, and the GSAP MotionPath token that walks it |
| `LessonNode.tsx` | One stop on the path: state, colour, teacher avatar, Bit marker |
| `QuizCard.tsx` | One question: visuals, choices, voice answering. Also exports `Shape` |
| `TracingExercise.tsx` | Finger tracing with dot targets and stray detection |
| `LearnCards.tsx` | Flip cards for colours, letters, numbers and opposites |
| `GameButton.tsx` | `GameButton` and `RoundButton` — the chunky candy buttons |
| `ProgressBar.tsx` | The vine-and-honey progress bar |
| `Ambient.tsx` | Fireflies, falling leaves, butterflies, clouds, light rays, twinkles |
| `AskOllie.tsx`, `MicButton.tsx` | Typed or spoken questions (Sarvam speech-to-text) |
| `LanguageSelector.tsx` | The six-language switch |

## Naming

`SparkIcon`, `ZingIcon` and `WingIcon` are the ZOOLI names for what used to be
the star, gem and flame icons. Use the ZOOLI names everywhere — no aliases to
the old names remain.

## The HUD and flying rewards

`StatsBar` tags each counter with `data-hud="spark" | "zing" | "wing" | "badge" | "bit"`.
`fx.fly(kind, from, count)` looks that attribute up to find where to fly to, and
`ollieFlight.carryBit()` uses `data-hud="bit"`. If you rename a counter, rename
its `data-hud` with it.
