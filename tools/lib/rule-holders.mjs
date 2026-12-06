// Who holds a rule, read from the code and not from a label: the audit (the ids it reports), the lint (the kinds of finding that name the rule),
// a script of tools/check (the rule names it), the contract of a page (src/scenario.js names the rule in what it finds wrong).
// A rule nobody holds is held by a reader alone: a person or an agent that looks at the screen. tools/improve/signals.mjs counts them, `npm run find -- rule <id>` prints them.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './projects.mjs';
import { LINT } from './source-lint.mjs';
import { RULES } from '../../src/constitution/rules.js';

const read = (p) => readFileSync(join(root, p), 'utf8');
const idsIn = (text, re) => new Set([...text.matchAll(re)].map((m) => m[1]));

/** `{ [id]: { audit, lint: [kinds], tools: [scripts], contract } }` for every rule. */
export function holders() {
  const audit = idsIn(`${read('src/constitution/audit.js')}\n${read('src/constitution/audit-tabs.js')}`, /\badd\('([A-Z]+\d+)'/g);
  const contract = idsIn(read('src/scenario.js'), /\(([A-Z]+\d+)\)`/g);
  return Object.fromEntries(RULES.map((r) => [r.id, {
    audit: audit.has(r.id),
    lint: Object.entries(LINT).filter(([, x]) => x.rule === r.id).map(([kind]) => kind),
    tools: [r.tool, ...(r.tools || [])].filter(Boolean),
    contract: contract.has(r.id),
    // the single assertions of the rule, each with what holds it: a kind of finding of the lint that names it, or what the rule says holds it
    parts: (r.asserts || []).map((a) => ({ id: a.id, text: a.text, heldBy: [...Object.entries(LINT).filter(([, x]) => x.part === a.id).map(([kind]) => `the lint (${kind})`), ...(a.held ? [a.held === 'audit' ? 'the audit' : 'a script'] : [])] })),
  }]));
}

/** How a rule is held, in words: `the audit, the lint (raw-color, raw-size)`; `a reader alone` when nothing holds it. */
export function heldBy(h) {
  const by = [h.audit && 'the audit', h.lint.length && `the lint (${h.lint.join(', ')})`, h.tools.length && `a script (${h.tools.join(', ')})`, h.contract && 'the contract of a page (src/scenario.js)'].filter(Boolean);
  return by.length ? by.join(', ') : 'a reader alone';
}

/** The rules nobody holds but a reader. */
export const unheld = () => Object.entries(holders()).filter(([, h]) => !h.audit && !h.lint.length && !h.tools.length && !h.contract).map(([id]) => id);
