#!/usr/bin/env node
// Runs the constitution audit (src/constitution/audit.js, the rules marked check: auto) on the pages of baseui that are not galleries (the form templates), in a real browser, and
// prints what it finds. Needs Playwright (npm i -D playwright) and the repository served over HTTP:
//
//   python3 -m http.server 8000 &
//   node tools/check/constitution.mjs http://localhost:8000 [path …]
//
// Each page is checked on a wide and a narrow screen. The exit code is 1 when something is found, so it can run in CI. A project audits its own pages with its own check.
import { launch, sweep, report, arg } from '../lib/sweep.mjs';
import { audit, key, known } from '../lib/constitution-audit.mjs';

const base = arg(2, 'http://localhost:8000');
const PAGES = ['templates/frame/?t=contact-form', 'templates/frame/?t=two-column-form', 'templates/frame/?t=checkout-form', 'templates/frame/?t=checkout-wizard', 'templates/frame/?t=settings-form', 'templates/frame/?t=login-simple'];
const paths = process.argv.slice(3).length ? process.argv.slice(3) : PAGES;

const browser = await launch().catch((e) => { console.error(e.message); process.exit(2); });
const found = await sweep({ browser, base, paths, widths: [1500, 390], spa: true, audit, key });
await browser.close();
process.exit(report(known(found, new URL('./audit-baseline.json', import.meta.url), { full: process.argv.length <= 3 }), { name: 'Constitution audit', pages: paths.length, clean: 'nothing found', noun: 'finding' }));
