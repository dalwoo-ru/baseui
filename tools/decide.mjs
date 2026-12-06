#!/usr/bin/env node
// The decisions of the person and where each class of them stands (tools/lib/decisions.mjs).
//
//   npm run decide                       every class: how many decisions, how often the agent chose the same, the rung
//   npm run decide -- next-step          one class: its rung, and its lessons (what the person chose otherwise, and why); read it before you recommend
//   npm run decide -- add --class next-step --question "What next?" --agent "what I recommended" --person "what was chosen" --agree
//   npm run decide -- add ... --disagree --why "the reason the person gave, or the one you take from it"
//   ... --json
import { appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './lib/projects.mjs';
import { CLASSES, LOG, lessons, readLog, recordProblems, standing, standings } from './lib/decisions.mjs';

const argv = process.argv.slice(2);
const flag = (name) => { const i = argv.indexOf(name); if (i < 0) return false; argv.splice(i, 1); return true; };
const option = (name) => { const i = argv.indexOf(name); if (i < 0) return undefined; return argv.splice(i, 2)[1]; };
const json = flag('--json');
const percent = (x) => (x == null ? '—' : `${Math.round(x * 100)}%`);
const records = readLog();

if (argv[0] === 'add') {
  const agree = flag('--agree') ? true : flag('--disagree') ? false : undefined;
  const record = { date: option('--date') || new Date().toISOString().slice(0, 10), class: option('--class'), question: option('--question'), agent: option('--agent'), person: option('--person'), agree, ...(argv.includes('--why') ? { why: option('--why') } : {}) };
  const problems = recordProblems(record);
  if (problems.length) { console.error(`Not written: ${problems.join('; ')}`); process.exit(1); }
  appendFileSync(join(root, LOG), `${JSON.stringify(record)}\n`);
  const s = standing([...records, record], record.class);
  console.log(json ? JSON.stringify({ type: 'decision.add', data: { record, standing: s } }, null, 2) : `Written. ${record.class}: ${s.count} decisions, ${percent(s.agreement)} the same, rung ${s.rung}`);
} else if (argv[0]) {
  if (!CLASSES[argv[0]]) { console.error(`No class "${argv[0]}": ${Object.keys(CLASSES).join(', ')}`); process.exit(1); }
  const s = standing(records, argv[0]);
  const l = lessons(records, argv[0]);
  console.log(json ? JSON.stringify({ type: 'decision.class', data: { standing: s, lessons: l } }, null, 2) : [
    `# ${s.class}: ${CLASSES[s.class]}`, '',
    `Rung: ${s.rung}. ${s.count} decisions, the agent chose the same in ${percent(s.agreement)} of the last ${s.window}`,
    ...(s.next ? [`Next: ${s.next}`] : []),
    ...(l.length ? ['', 'Lessons (the person chose otherwise)', ...l.map((r) => `- ${r.date} ${r.question}\n  the agent: ${r.agent}\n  the person: ${r.person}\n  why: ${r.why}`)] : []),
  ].join('\n'));
} else {
  const all = standings(records);
  console.log(json ? JSON.stringify({ type: 'decision.standings', data: all }, null, 2) : [
    ...all.map((s) => `${s.class.padEnd(10)} ${s.rung.padEnd(8)} ${String(s.count).padStart(3)} decisions, ${percent(s.agreement)} the same${s.pinned ? ' (always asked)' : ''}`),
    '', 'One class and its lessons: npm run decide -- <class>',
  ].join('\n'));
}
