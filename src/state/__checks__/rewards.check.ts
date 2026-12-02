/**
 * Logic checks for the ZOOLI reward rules.
 *
 * These exercise the pure parts of the reward system — the Wings streak,
 * Bit de-duplication, the Bit quiz threshold and the daily quest pick — with
 * no browser involved.
 *
 *   npm run check
 */
import { BITS, BIT_QUIZ_THRESHOLD, TOTAL_BITS, bitForNode } from '../../data/rewards'
import { PATHS, type BitId } from '../../data/lessons'
import { daysBetween, today } from '../../lib/persist'
import { SAMPLE_LESSONS } from '../../features/lessons/lessonTypes'
import { QUESTS, questForDay } from '../../features/wonderflight/quests'

// This file runs under Node, not in the browser. Declared locally so the app
// does not need @types/node just to typecheck its own checks.
declare const process: { exit(code: number): never }

let failures = 0
function check(name: string, ok: boolean, detail = '') {
  if (ok) {
    console.log(`  ok   ${name}`)
  } else {
    failures += 1
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ''}`)
  }
}

// ---------------------------------------------------------------- Wings streak
// Same rule as the store's growWings, kept here so the behaviour is pinned down.
function wingsAfter(prev: { wings: number; lastLearnedOn: string | null }, day: string) {
  if (prev.lastLearnedOn === day) return prev.wings
  const gap = prev.lastLearnedOn ? daysBetween(prev.lastLearnedOn, day) : NaN
  return gap === 1 ? prev.wings + 1 : 1
}

console.log('\nWings (learning streak)')
check('first ever day gives 1 Wing', wingsAfter({ wings: 0, lastLearnedOn: null }, '2026-03-10') === 1)
check('a second lesson the same day does not add a Wing', wingsAfter({ wings: 4, lastLearnedOn: '2026-03-10' }, '2026-03-10') === 4)
check('the next day adds one Wing', wingsAfter({ wings: 4, lastLearnedOn: '2026-03-10' }, '2026-03-11') === 5)
check('a skipped day starts again at 1', wingsAfter({ wings: 9, lastLearnedOn: '2026-03-10' }, '2026-03-12') === 1)
check('a long gap starts again at 1', wingsAfter({ wings: 30, lastLearnedOn: '2026-01-01' }, '2026-03-12') === 1)
check('crossing a month boundary still counts as consecutive', wingsAfter({ wings: 2, lastLearnedOn: '2026-01-31' }, '2026-02-01') === 3)
check('crossing a year boundary still counts as consecutive', wingsAfter({ wings: 2, lastLearnedOn: '2025-12-31' }, '2026-01-01') === 3)
check('today() is a YYYY-MM-DD stamp', /^\d{4}-\d{2}-\d{2}$/.test(today()))

// ---------------------------------------------------------------- Bits
console.log('\nBits')
check('there are exactly six Bits', BITS.length === 6 && TOTAL_BITS === 6, `got ${BITS.length}`)
check('every Bit id is unique', new Set(BITS.map((b) => b.id)).size === 6)
check('every Bit fills a different Totem slot', new Set(BITS.map((b) => `${b.slot.col},${b.slot.row}`)).size === 6)
check('the six slots cover the whole 3x2 Totem', BITS.every((b) => b.slot.col <= 2 && b.slot.row <= 1))

for (const bit of BITS) {
  const nodes = PATHS[bit.source.grade].nodes
  check(`Bit "${bit.id}" is attached to a real path stop (${bit.source.grade}/${bit.source.nodeId})`, nodes.some((n) => n.id === bit.source.nodeId))
}
check('no two Bits come from the same stop', new Set(BITS.map((b) => `${b.source.grade}/${b.source.nodeId}`)).size === 6)
check('each grade hands out exactly two Bits', (['prekg', 'lkg', 'ukg'] as const).every((g) => BITS.filter((b) => b.source.grade === g).length === 2))

// bitForNode must be the only route to a Bit, and must not invent one.
check('bitForNode finds the Shape Garden Bit', bitForNode('prekg', 'p-garden')?.id === 'leaf')
check('bitForNode finds the Letter Lanterns Bit', bitForNode('lkg', 'l-lanterns')?.id === 'lantern')
check('bitForNode finds the Number Nest Bit', bitForNode('ukg', 'u-nest')?.id === 'egg')
check('bitForNode gives nothing for an ordinary stop', bitForNode('prekg', 'p1') === undefined)
check('bitForNode does not cross grades', bitForNode('lkg', 'p-garden') === undefined)

// The store's collectBit rule: a Bit is added once and never again.
function collectBit(bits: BitId[], bit: BitId) {
  return bits.includes(bit) ? bits : [...bits, bit]
}
let held: BitId[] = []
held = collectBit(held, 'leaf')
held = collectBit(held, 'leaf')
held = collectBit(held, 'leaf')
check('collecting the same Bit three times keeps one copy', held.length === 1, `got ${held.length}`)
for (const b of BITS) held = collectBit(held, b.id)
check('collecting every Bit gives six', held.length === 6, `got ${held.length}`)
held = collectBit(held, 'leaf')
check('a seventh collection cannot exceed six', held.length === 6)

// ---------------------------------------------------------------- Bit threshold
console.log('\nBit quiz threshold')
const earns = (firstTry: number, total: number) => (total ? firstTry / total : 0) >= BIT_QUIZ_THRESHOLD
check('3 of 3 first-try answers earns the Bit', earns(3, 3))
check('2 of 3 first-try answers earns the Bit', earns(2, 3))
check('1 of 3 first-try answers does not', !earns(1, 3))
check('0 of 3 first-try answers does not', !earns(0, 3))
check('a quiz with no questions does not hand out a Bit', !earns(0, 0))

// ---------------------------------------------------------------- Sample lessons
console.log('\nSample lessons')
for (const meta of Object.values(SAMPLE_LESSONS)) {
  const nodes = PATHS[meta.grade].nodes
  const node = nodes.find((n) => n.id === meta.nodeId)
  check(`"${meta.id}" is reachable from the ${meta.grade} learning path`, !!node)
  check(`"${meta.id}" node declares the sample activity`, node?.activity?.kind === 'sample' && node.activity.lesson === meta.id)
  check(`"${meta.id}" names a Bit that exists`, BITS.some((b) => b.id === meta.bit))
  check(`"${meta.id}" Bit is the one its stop hands over`, bitForNode(meta.grade, meta.nodeId)?.id === meta.bit)
}
check('one sample lesson per grade', new Set(Object.values(SAMPLE_LESSONS).map((m) => m.grade)).size === 3)

// ---------------------------------------------------------------- Wonder Flight
console.log("\nOllie's Wonder Flight")
check('there is more than one quest to rotate through', QUESTS.length > 1, `got ${QUESTS.length}`)
check('every quest id is unique', new Set(QUESTS.map((q) => q.id)).size === QUESTS.length)
check(
  'every quest has two or three questions with a valid answer',
  QUESTS.every((q) => q.questions.length >= 2 && q.questions.length <= 3 && q.questions.every((x) => x.answer >= 0 && x.answer < x.options.length)),
)
check('the same day always gives the same quest', questForDay('2026-04-01').id === questForDay('2026-04-01').id)
const picks = new Set(Array.from({ length: 60 }, (_, i) => questForDay(`2026-05-${String((i % 28) + 1).padStart(2, '0')}`).id))
check('different days spread across several quests', picks.size >= 4, `saw ${picks.size} distinct quests`)
check(
  'every quest covers one of the allowed topics',
  QUESTS.every((q) =>
    ['topicNature', 'topicAnimals', 'topicSpace', 'topicScience', 'topicArt', 'topicHabits', 'topicObjects', 'topicEnvironment', 'topicFacts'].includes(q.topic),
  ),
)

// ---------------------------------------------------------------- Learning path
console.log('\nLearning path')
for (const g of ['prekg', 'lkg', 'ukg'] as const) {
  const nodes = PATHS[g].nodes
  check(`${g} starts with a start flag`, nodes[0]?.type === 'start')
  check(`${g} ends with the journey chest`, nodes[nodes.length - 1]?.type === 'badge')
  check(`${g} node ids are unique`, new Set(nodes.map((n) => n.id)).size === nodes.length)
  check(`${g} has a sample lesson stop`, nodes.some((n) => n.type === 'sample'))
}

console.log(failures === 0 ? '\nAll reward checks passed.\n' : `\n${failures} check(s) FAILED.\n`)
process.exit(failures === 0 ? 0 : 1)
