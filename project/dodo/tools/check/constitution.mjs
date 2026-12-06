#!/usr/bin/env node
// Runs the constitution audit (src/constitution/audit.js, the rules marked check: auto) on the pages of this project, in a real browser: the showcase, the menu, a product in its dialog, and
// the checkout with a line in the cart. Needs Playwright and the repository served over HTTP:
//
//   node project/dodo/tools/check/constitution.mjs http://localhost:8000 [path …]
import { launch, sweep, report, arg } from '../../../../tools/lib/sweep.mjs';
import { audit, key, known } from '../../../../tools/lib/constitution-audit.mjs';
import { MENU } from '../../example/menu-data.js';

const base = arg(2, 'http://localhost:8000');
const pizza = MENU[0].items.find((p) => p.price) || MENU[0].items[0];
const PAGES = ['project/dodo/', 'project/dodo/example/#/', `project/dodo/example/#/product/${pizza.id}`];
const CHECKOUT = ['project/dodo/example/#/checkout'];
const paths = process.argv.slice(3).length ? process.argv.slice(3) : PAGES;

const browser = await launch().catch((e) => { console.error(e.message); process.exit(2); });
const found = await sweep({ browser, base, paths, widths: [1500, 390], spa: true, audit, key });
// the checkout needs a line in the cart: the state of the example is made first
let more = 0;
if (!process.argv.slice(3).length) {
  const state = JSON.stringify([{ key: `${pizza.id}:30:thin`, id: pizza.id, name: pizza.name, price: pizza.price, qty: 1, img: pizza.img, note: '30 см, тонкое тесто' }]);
  const again = await sweep({ browser, base, paths: CHECKOUT, widths: [1500, 390], spa: true, audit, key, init: [(s) => { if (!localStorage.getItem('baseui-dodo')) localStorage.setItem('baseui-dodo', s); }, state] });
  for (const [k, where] of again) { if (!found.has(k)) found.set(k, new Set()); for (const w of where) found.get(k).add(`${w} (with a cart)`); }
  more = CHECKOUT.length;
}
await browser.close();
process.exit(report(known(found, new URL('./audit-baseline.json', import.meta.url), { full: process.argv.length <= 3 }), { name: 'Constitution audit', pages: paths.length + more, clean: 'nothing found', noun: 'finding' }));
