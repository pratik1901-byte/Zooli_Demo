# `features/` — self-contained features

Each folder owns one feature end to end: its data, its components and its
animations. A feature may use `components/`, `data/`, `lib/` and the store, but
features do not reach into each other.

```
features/
├── intro/          The introduction video
│   └── IntroVideo.tsx        Muted autoplay, sound toggle, skip, graceful fallback
│
├── lessons/        The three sample lessons
│   ├── lessonTypes.ts        The six-stage cycle + the lesson registry (SAMPLE_LESSONS)
│   ├── LessonShell.tsx       The frame: stage trail, transitions, per-stage Sparks
│   ├── interactions.tsx      Shared interactive parts: Sorter, PairMatcher, TapToLearn
│   ├── ShapeGarden.tsx       Pre-KG — circles, squares, triangles
│   ├── LetterLanterns.tsx    LKG — upper/lower case, beginning letters
│   ├── NumberNest.tsx        UKG — counting, grouping, addition, patterns
│   └── index.ts              What the rest of the app imports
│
├── ollie/          Principal Ollie's flight animations
│   ├── ollieFlight.ts        The flight bus: intoLesson(), backToTree(), carryBit()
│   └── OllieFlightLayer.tsx  Mounted once in App; flies the existing FlyingOllie rig
│
├── rewards/        Bits and the Totem
│   ├── TotemArt.tsx          The one drawing the six Bits add up to
│   ├── BitsBoard.tsx         The six-slot shelf and the n-of-6 count
│   └── TotemReveal.tsx       The assembly animation when the sixth Bit lands
│
└── wonderflight/   Ollie's Wonder Flight (the daily side quest)
    ├── quests.ts             The curated quests + the deterministic daily pick
    └── WonderFlight.tsx      The screen, the gentle timer, the grown-ups panel
```

Everything these features award goes through `state/store.tsx`. None of them
write to local storage directly.

## The six-stage lesson cycle

Every sample lesson runs the same cycle, enforced by `LessonShell`:

```
Introduction → Learn → Interact → Practice → Quiz → Reward
```

A lesson file supplies the four middle stages as render functions and gets a
`StageApi` with `next()`, `react()`, `slip()` and `reportQuiz()`. The shell owns
the stage trail, the transitions, the per-stage Spark, and the hand-off to the
reward sequence — so a new lesson is content only.
