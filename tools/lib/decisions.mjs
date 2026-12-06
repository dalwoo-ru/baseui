// The lessons: what the person chose otherwise than the agent recommended, and why. The agent reads them before it recommends in the same class again.
// The log is decisions.jsonl, one JSON object a line: { date, class, question, agent, person, why }.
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

/** The records of the log, oldest first. */
export function readLog(file = join(root, LOG)) {
  if (!existsSync(file)) return [];
  return readFileSync(file, 'utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
}

/** What is wrong with a record, as texts. */
export function recordProblems(r) {
  const out = [];
  for (const key of ['date', 'class', 'question', 'agent', 'person', 'why']) if (typeof r[key] !== 'string' || !r[key].trim()) out.push(`no ${key}`);
  if (r.class && !CLASSES[r.class]) out.push(`the class \`${r.class}\` is not one of ${Object.keys(CLASSES).join(', ')}`);
  return out;
}

/** The lessons, newest first; of one class when it is given. */
export const lessons = (records, cls) => records.filter((r) => r.why && (!cls || r.class === cls)).reverse();
