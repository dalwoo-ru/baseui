// The constitution audit as a browser sweep takes it: the static audit of src/constitution/audit.js, then the one that presses the tabs (D17), and how a finding is keyed.
// Shared by tools/check/constitution.mjs (the pages of baseui) and by the projects that audit their own pages.
export const audit = (page) => page.evaluate(async () => {
  const m = await import('/src/constitution/audit.js');
  const tabs = await import('/src/constitution/audit-tabs.js');
  // the static audit first, then the one that presses the tabs (D17); it puts the page back
  return [...m.auditConstitution(document.body), ...(await tabs.auditTabs(document.body))].map((v) => ({ id: v.id, note: v.note }));
});
export const key = (r) => `${r.id.padEnd(4)} ${r.note}`;

// ---- what the audit found when a check came: known, so it does not fail (the same idea as the baseline of the lint) -------------------------------------------
// A new check of the audit meets pages that were made before it. Their findings are written to `audit-baseline.json` beside the script that sweeps them, as
// "<rule> <page @width>": they are reported as known and do not fail; a new page, or a known page that breaks another rule, fails. The file only shrinks:
// a finding that is gone leaves it by itself on a run of every page. To take what is there now as known (a decision of the person, not a way to pass):
//   AUDIT_UPDATE_BASELINE=<rule id>[,<rule id>] node tools/check/all.mjs constitution
// Only the rules named are taken (the check that is new); what was known stays, and any other finding still fails.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const NOTE = 'What the audit found on these pages when a check came: known, so it does not fail. It only shrinks: a finding that is gone leaves by itself, a new one is fixed, not added here.';

/** `found` (the Map of a sweep: finding -> the places) without what the baseline knows. `file` is a URL or a path; `full` says every page was swept. */
export function known(found, file, { full = true } = {}) {
  const path = typeof file === 'string' ? file : fileURLToPath(file);
  const entries = [...found].flatMap(([k, where]) => [...where].map((w) => `${k.slice(0, 4).trim()} ${w}`));
  let base = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')).known : [];
  const taken = (process.env.AUDIT_UPDATE_BASELINE || '').split(',').filter((id) => /^[A-Z]+\d+$/.test(id));
  if (taken.length && full) {
    base = [...new Set([...base.filter((b) => entries.includes(b)), ...entries.filter((e) => taken.includes(e.split(' ')[0]))])].sort();
    if (base.length || existsSync(path)) writeFileSync(path, `${JSON.stringify({ note: NOTE, known: base }, null, 1)}\n`);
    console.log(`${path.split('/').slice(-4).join('/')}: ${base.length} known (the rules taken: ${taken.join(', ')})`);
  }
  if (!base.length) return found;
  const left = new Map();
  let old = 0;
  for (const [k, where] of found) {
    const fresh = [...where].filter((w) => !base.includes(`${k.slice(0, 4).trim()} ${w}`));
    old += where.size - fresh.length;
    if (fresh.length) left.set(k, new Set(fresh));
  }
  const still = base.filter((b) => entries.includes(b));
  if (full && still.length < base.length) {
    writeFileSync(path, `${JSON.stringify({ note: NOTE, known: still }, null, 1)}\n`);
    console.log(`${base.length - still.length} known finding(s) of the audit are gone and left the baseline (${still.length} left). Commit the file`);
  }
  if (old) console.log(`${old} known in the baseline of the audit (${[...new Set(still.map((b) => b.split(' ')[0]))].join(', ')})`);
  return left;
}
