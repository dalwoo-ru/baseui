#!/usr/bin/env node
// The lessons: what the person chose otherwise than the agent recommended (tools/lib/decisions.mjs).
//
//   npm run decide                       every lesson, newest first, by class
//   npm run decide -- next-step          the lessons of one class
//   npm run decide -- add --class next-step --question "What next?" --agent "what I recommended" --person "what was chosen" --why "the lesson"
import { appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './lib/projects.mjs';
import { CLASSES, LOG, lessons, readLog, recordProblems } from './lib/decisions.mjs';

const argv = process.argv.slice(2);
const option = (name) => { const i = argv.indexOf(name); if (i < 0) return undefined; return argv.splice(i, 2)[1]; };

if (argv[0] === 'add') {
  const record = { date: option('--date') || new Date().toISOString().slice(0, 10), class: option('--class'), question: option('--question'), agent: option('--agent'), person: option('--person'), why: option('--why') };
  const problems = recordProblems(record);
  if (problems.length) { console.error(`Not written: ${problems.join('; ')}`); process.exit(1); }
  appendFileSync(join(root, LOG), `${JSON.stringify(record)}\n`);
  console.log(`Written: a lesson of ${record.class}`);
} else {
  if (argv[0] && !CLASSES[argv[0]]) { console.error(`No class "${argv[0]}": ${Object.keys(CLASSES).join(', ')}`); process.exit(1); }
  const list = lessons(readLog(), argv[0]);
  console.log(list.length ? list.map((r) => `[${r.class}] ${r.question}\n  recommended: ${r.agent}\n  chosen: ${r.person}\n  lesson: ${r.why}`).join('\n') : 'No lessons yet');
}
