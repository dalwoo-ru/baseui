// The decisions of the person, kept: what the agent would have chosen, what the person chose, and why. It is how the person leaves a kind of decision
// step by step and can come back: the share of the last decisions of a class in which the agent chose the same is a number, and the number sets the rung.
//
//   ask      the agent recommends and the person chooses (where every class starts)
//   propose  the agent chooses and says so in its answer; the person overrules when they disagree, and that is a new record
//   act      the agent chooses; it says so only when it is unsure
//
// A class that cannot be undone (PINNED) stays at `ask` whatever the number. The log is decisions.jsonl, one JSON object a line:
//   { date, class, question, agent, person, agree, why? }
// `agree` is whether the person chose what the agent recommended; a choice that changes the recommendation is a disagreement. `why` is the lesson:
// the agent reads the disagreements of a class before it recommends in it (`npm run decide -- <class>`).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './projects.mjs';

export const LOG = 'decisions.jsonl';
/** The classes a decision is one of; a new one is added here when none fits. */
export const CLASSES = {
  'next-step': 'what to do next, among several things worth doing',
  level: 'where a change goes: a page, a product or the system',
  look: 'a gap, a size, a color or a layout, among the tokens',
  copy: 'the words on a page',
  rule: 'to keep a rule of the constitution or to break it here',
  delivery: 'what leaves the machine: a push, a release, a message to someone',
};
/** Never left to the agent: what cannot be taken back. */
export const PINNED = ['delivery'];
export const WINDOW = 20;
export const RUNGS = [
  { rung: 'act', from: 20, agreement: 0.95 },
  { rung: 'propose', from: 10, agreement: 0.8 },
  { rung: 'ask', from: 0, agreement: 0 },
];

/** The records of the log, oldest first. */
export function readLog(file = join(root, LOG)) {
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
}

/** What is wrong with a record, as texts. */
export function recordProblems(r) {
  const out = [];
  for (const key of ['date', 'class', 'question', 'agent', 'person']) if (typeof r[key] !== 'string' || !r[key].trim()) out.push(`no ${key}`);
  if (r.class && !CLASSES[r.class]) out.push(`the class \`${r.class}\` is not one of ${Object.keys(CLASSES).join(', ')}`);
  if (typeof r.agree !== 'boolean') out.push('`agree` is true or false');
  if (r.agree === false && !r.why?.trim()) out.push('a disagreement has a `why`: it is the lesson');
  return out;
}

/** Where a class stands: `{ class, count, window, agreement, rung, pinned, next }`. `next` says what moves it up. */
export function standing(records, cls) {
  const of = records.filter((r) => r.class === cls);
  const last = of.slice(-WINDOW);
  const agreement = last.length ? last.filter((r) => r.agree).length / last.length : null;
  const pinned = PINNED.includes(cls);
  const earned = RUNGS.find((x) => of.length >= x.from && (agreement ?? 0) >= x.agreement);
  const rung = pinned ? 'ask' : earned.rung;
  const above = RUNGS[RUNGS.findIndex((x) => x.rung === rung) - 1];
  const next = pinned ? 'never: it cannot be taken back' : !above ? null
    : `${above.rung} from ${above.from} decisions with ${Math.round(above.agreement * 100)}% of the last ${WINDOW} the same (now ${of.length}${agreement == null ? '' : `, ${Math.round(agreement * 100)}%`})`;
  return { class: cls, count: of.length, window: last.length, agreement, rung, pinned, next };
}

/** Every class, with the ones nobody has decided in yet. */
export const standings = (records) => Object.keys(CLASSES).map((c) => standing(records, c));
/** The lessons of a class: its disagreements, newest first. */
export const lessons = (records, cls) => records.filter((r) => r.class === cls && !r.agree).reverse();
