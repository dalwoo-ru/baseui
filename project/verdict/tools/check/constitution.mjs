#!/usr/bin/env node
// Runs the constitution audit (the rules marked check: auto) on the pages of Verdict, in a real browser: the showcase, the overview, the compare page,
// the decision form with a plan in it and the log. Needs Playwright and the repository served over HTTP:
//
//   node project/verdict/tools/check/constitution.mjs http://localhost:8000 [path …]
import { launch, sweep, report, arg } from '../../../../tools/lib/sweep.mjs';
import { audit, key, known } from '../../../../tools/lib/constitution-audit.mjs';

const base = arg(2, 'http://localhost:8000');
const PAGES = ['project/verdict/', 'project/verdict/example/#/', 'project/verdict/example/#/requests', 'project/verdict/example/#/planning', 'project/verdict/example/#/activity'];
const WITH_PLAN = ['project/verdict/example/#/h/pdf'];
const SIGNED_OUT = ['project/verdict/example/#/requests'];
const paths = process.argv.slice(3).length ? process.argv.slice(3) : PAGES;

const browser = await launch().catch((e) => { console.error(e.message); process.exit(2); });
const found = await sweep({ browser, base, paths, widths: [1440], spa: true, audit, key });
let more = 0;
if (!process.argv.slice(3).length) {
  const state = JSON.stringify({ plan: ['pdf', 'hints'] });
  const again = await sweep({ browser, base, paths: WITH_PLAN, widths: [1440], spa: true, audit, key, init: [(s) => { if (!localStorage.getItem('baseui-verdict')) localStorage.setItem('baseui-verdict', s); }, state] });
  for (const [k, where] of again) { if (!found.has(k)) found.set(k, new Set()); for (const w of where) found.get(k).add(`${w} (with a plan)`); }
  const out = await sweep({ browser, base, paths: SIGNED_OUT, widths: [1440], spa: true, audit, key, init: [(s) => localStorage.setItem('baseui-verdict', s), JSON.stringify({ session: null })] });
  for (const [k, where] of out) { if (!found.has(k)) found.set(k, new Set()); for (const w of where) found.get(k).add(`${w} (signed out)`); }
  more = WITH_PLAN.length + SIGNED_OUT.length;
}
await browser.close();
process.exit(report(known(found, new URL('./audit-baseline.json', import.meta.url), { full: process.argv.length <= 3 }), { name: 'Constitution audit', pages: paths.length + more, clean: 'nothing found', noun: 'finding' }));
