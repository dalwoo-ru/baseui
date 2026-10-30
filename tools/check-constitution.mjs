#!/usr/bin/env node
// Runs the constitution audit (src/constitution/audit.js, the rules marked check: auto) on the example products and on the showcase of Overgear, in a real browser,
// and prints what it finds. Needs Playwright (npm i -D playwright) and the repository served over HTTP:
//
//   python3 -m http.server 8000 &
//   node tools/check-constitution.mjs http://localhost:8000 [path …]     # default: the pages of Overgear below
//
// Each page is checked on a wide and a narrow screen. The exit code is 1 when something is found, so it can run in CI.
const base = (process.argv[2] || 'http://localhost:8000').replace(/\/$/, '');
const PAGES = ['overgear/#/theme', 'overgear/#/typography', 'overgear/#/colors', 'overgear/example/#/', 'overgear/example/#/games/wow', 'overgear/example/#/offer/venomous-abyss-heroic', 'overgear/example/#/catalog', 'overgear/example/#/account', 'overgear/example/#/info/terms'];
const paths = process.argv.slice(3).length ? process.argv.slice(3) : PAGES;
let chromium;
try { ({ chromium } = await import('playwright')); } catch { console.error('Playwright is not installed: npm i -D playwright'); process.exit(2); }

const browser = await chromium.launch();
const found = new Map();
for (const path of paths) {
  for (const width of [1500, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(`${base}/${path}`);
    await page.waitForTimeout(1800);
    const rows = await page.evaluate(async () => {
      const m = await import('/src/constitution/audit.js');
      return m.auditConstitution(document.body).map((v) => ({ id: v.id, note: v.note }));
    });
    for (const r of rows) {
      const key = `${r.id.padEnd(4)} ${r.note}`;
      if (!found.has(key)) found.set(key, new Set());
      found.get(key).add(`${path} @${width}`);
    }
    await page.close();
  }
}
await browser.close();

if (!found.size) { console.log(`Constitution audit: ${paths.length} pages, nothing found.`); process.exit(0); }
for (const [key, where] of found) console.log(`${key}\n    ${[...where].join('  ')}`);
console.log(`\nConstitution audit: ${found.size} finding${found.size === 1 ? '' : 's'} on ${paths.length} pages.`);
process.exit(1);
