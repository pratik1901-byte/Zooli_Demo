# `i18n/` — six languages

`strings.ts` holds everything the child can read, in English, Hindi, Tamil,
Telugu, Kannada and Marathi.

## How it is laid out

```ts
const en = { ... }                                // the full set — the source of truth
export type Key = keyof typeof en                 // every key in the app
const hi: Partial<Record<Key, string>> = { ... }   // the others may be partial
```

Any key missing from a language **falls back to English** at runtime, so a
partly translated language still works.

## Adding a string

1. Add it to `en` first. That is what creates the `Key`.
2. Use it: `const { t } = useStore()`, then `t('myKey')`.
3. Add translations to `hi`, `ta`, `te`, `kn` and `mr` when you have them.

Placeholders are `{name}`-style: `t('wingsStreak', { n: 5 })`,
`t('bitsCollected', { n: 3, total: 6 })`.

## The reward names are not translated

**Wings, Zings, Sparks, Badges, Bits** and **Totem** are ZOOLI's own names and
read the same in every language — that is deliberate, so a child hears one word
for each reward wherever they are. Only the sentences around them are
translated.

## Also here

`NUMERALS` gives each language's own digits (`०१२…`, `௦௧௨…`), used by the
counting activities and the Number Nest lesson.
