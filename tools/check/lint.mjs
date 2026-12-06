#!/usr/bin/env node
// The lint of the sources (tools/lib/source-lint.mjs): the pages and the CSS of the projects and the templates of the system, read as text. No browser, about a second.
// A new finding fails, with the rule, the place and what to write instead. What was there before the lint is the baseline of its scope (lint-baseline.json beside the code):
// it does not fail, and when one of its findings is fixed the baseline loses it by itself, so it only shrinks.
//
//   node tools/check/lint.mjs                      # every scope
//   node tools/check/lint.mjs project/<id>/example/page.jsx …   # these files only
//   node tools/check/lint.mjs --known              # the baseline too: the debt, by finding
//   node tools/check/lint.mjs --update-baseline --kind <id>[,<id>]   # when a check is new: take what it finds on the code made before it as known.
//                                                  # Only the kinds named, only in a scope that had code before the check; never a way to pass with new code: fix it or keep it with `lint-ok`
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from '../lib/projects.mjs';
import { scopes, lintScope, againstBaseline, readBaseline, LINT } from '../lib/source-lint.mjs';

const args = process.argv.slice(2);
const update = args.includes('--update-baseline');
const showKnown = args.includes('--known');
const kindAt = args.indexOf('--kind');
const kinds = kindAt >= 0 ? (args.splice(kindAt, 2)[1] || '').split(',').filter(Boolean) : [];
const named = args.filter((a) => !a.startsWith('--'));
if (update && (!kinds.length || kinds.some((k) => !LINT[k]))) {
  console.error(`--update-baseline takes the findings of a check that is new, by name: --kind <id>[,<id>] (${Object.keys(LINT).join(', ')}).\nIt is for the code that was there before the check. New code is fixed, or keeps a finding with a comment: lint-ok <id>: <why>`);
  process.exit(2);
}
const only = named.length ? new Set(named) : null;

const NOTE = 'What the lint found when it came: known, so it does not fail. It only shrinks: a fixed finding leaves by itself (npm run lint), a new one is fixed, not added here.';
let problems = 0;
let known = 0;
let kept = 0;
const debt = {};
for (const scope of scopes()) {
  const r = lintScope(scope, only);
  kept += r.kept;
  const base = readBaseline(scope);
  if (update && !only) {
    // what was known stays (less what is fixed), and the findings of the named kinds are added; any other new finding is still a problem
    const { old } = againstBaseline(r.findings, base);
    const add = r.findings.filter((f) => !old.includes(f) && kinds.includes(f.id));
    const next = [...old, ...add].map((f) => f.key).sort();
    if (next.length || base.length) writeFileSync(join(root, scope.baseline), `${JSON.stringify({ note: NOTE, known: next }, null, 1)}\n`);
    console.log(`${scope.baseline}: ${next.length} known (${add.length} of ${kinds.join(', ')} taken)`);
    continue;
  }
  const { fresh, old, fixed } = againstBaseline(r.findings, base);
  known += old.length;
  for (const f of old) debt[f.id] = (debt[f.id] || 0) + 1;
  // a baseline loses what is fixed (only on a run of the whole scope: a run of some files does not see the rest)
  if (!only && fixed.length) {
    const left = [...base];
    for (const k of fixed) left.splice(left.indexOf(k), 1);
    writeFileSync(join(root, scope.baseline), `${JSON.stringify({ note: NOTE, known: left.sort() }, null, 1)}\n`);
    console.log(`${scope.baseline}: ${fixed.length} known finding${fixed.length === 1 ? ' is' : 's are'} fixed and left the baseline (${left.length} left). Commit the file`);
  }
  for (const f of showKnown ? [...fresh, ...old] : fresh) {
    const isOld = old.includes(f);
    if (!isOld) problems += 1;
    console.log(`${f.file}:${f.line}:${f.col}  ${f.id}${f.rule ? ` (${f.rule})` : ''}${isOld ? '  [known]' : ''}\n    ${f.message}\n    ${f.snippet}`);
  }
}
if (update) process.exit(0);
if (problems) console.log(`\nA finding that is right for its place keeps a comment on its line or the line above: lint-ok <id>: <why> (ids: ${Object.keys(LINT).join(', ')})`);
const debtText = Object.entries(debt).sort((a, b) => b[1] - a[1]).map(([id, n]) => `${id} ${n}`).join(', ');
console.log(`${problems} problem${problems === 1 ? '' : 's'}${known ? `; ${known} known in the baselines (${debtText})` : ''}${kept ? `; ${kept} kept with a reason` : ''}`);
process.exit(problems ? 1 : 0);
