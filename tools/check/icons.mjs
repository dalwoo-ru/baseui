#!/usr/bin/env node
// Runs the icon weight audit on every page of the documentation site and the examples: lists the outline icons whose stroke does not
// match the text beside them (and those that are next to a text so bold that the filled icon is the match).
// Needs Playwright and the site served over HTTP:
//
//   python3 -m http.server 8000 &
//   node tools/check/icons.mjs http://localhost:8000 [path …]      # default: every page of the docs, overgear/example/
//
// Icons of the catalog page are skipped on purpose. The exit code is 1 when something is found.
import { launch, docsLinks, sweep, report, arg } from '../lib/sweep.mjs';

const base = arg(2, 'http://localhost:8000');
const browser = await launch().catch((e) => { console.error(e.message); process.exit(2); });
const given = process.argv.slice(3);
const pages = given.length ? given : [...await docsLinks(browser, base), 'overgear/example/'];
const found = await sweep({
  browser, base, paths: pages, settle: 900,
  audit: (page) => page.evaluate(async (origin) => (await import(`${origin}/tools/audits/icon-audit.js`)).auditIcons(document.body), base),
  key: (r) => `${r.selector} next to “${r.text}” (${r.fontSize}px/${r.fontWeight}, icon ${r.iconSize}px): stroke ${r.stroke}, ${r.filled ? `needs ${r.wanted} → filled` : `recommended ${r.recommended}`}`,
});
await browser.close();
process.exit(report(found, { name: 'Icon weight', pages: pages.length, clean: 'every icon matches its text', noun: 'mismatch', limit: 4 }));
