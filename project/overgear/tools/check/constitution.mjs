#!/usr/bin/env node
// Runs the constitution audit (src/constitution/audit.js, the rules marked check: auto) on the pages of this project, in a real browser: the showcase, the example as a visitor with
// nothing in it, and the example as a logged-in visitor with a cart. Needs Playwright and the repository served over HTTP:
//
//   node project/overgear/tools/check/constitution.mjs http://localhost:8000 [path …]
//
// Each page is checked on a wide and a narrow screen. The exit code is 1 when something is found.
import { launch, sweep, report, arg } from '../../../../tools/lib/sweep.mjs';
import { audit, key, known } from '../../../../tools/lib/constitution-audit.mjs';
import { seedOrders } from '../../example/order-seed.js';

const base = arg(2, 'http://localhost:8000');
const PAGES = ['project/overgear/#/theme', 'project/overgear/#/typography', 'project/overgear/#/colors', 'project/overgear/example/#/', 'project/overgear/example/#/games/wow', 'project/overgear/example/#/offer/venomous-abyss-heroic', 'project/overgear/example/#/catalog', 'project/overgear/example/#/catalog/wow', 'project/overgear/example/#/account', 'project/overgear/example/#/info/terms'];
const paths = process.argv.slice(3).length ? process.argv.slice(3) : PAGES;
const browser = await launch().catch((e) => { console.error(e.message); process.exit(2); });
const found = await sweep({ browser, base, paths, widths: [1500, 390], spa: true, audit, key });

// The pages of the example as a logged-in visitor with a cart (the header has a balance, the cart and the checkout have lines): the pages above have a visitor with nothing in them.
// Only when no path was given on the command line.
// The orders are the seed of the example (made here, so the audit knows their links): the list, and the page of an order in a few statuses.
const SEED = seedOrders(Date.now());
const linkOf = (status, og) => SEED.find((o) => o.status === status && (og === undefined || !!o.og === og)).link;
const LOGGED_IN = ['project/overgear/example/#/', 'project/overgear/example/#/cart', 'project/overgear/example/#/checkout', 'project/overgear/example/#/account', 'project/overgear/example/#/orders', 'project/overgear/example/#/orders?demo=error', 'project/overgear/example/#/orders?demo=empty',
  `project/overgear/example/#/order/${linkOf('status/NEW', true)}`, `project/overgear/example/#/order/${linkOf('status/IN_PROGRESS', true)}`, `project/overgear/example/#/order/${linkOf('status/CONFIRM_DELIVERY')}`, `project/overgear/example/#/order/${linkOf('status/COMPLETED', true)}`,
  `project/overgear/example/#/order/${linkOf('status/UNDER_REVIEW')}`, `project/overgear/example/#/order/${linkOf('status/CANCELLED')}`, 'project/overgear/example/#/checkout/result/success', 'project/overgear/example/#/checkout/result/check', 'project/overgear/example/#/checkout/result/error'];
let more = 0;
if (!process.argv.slice(3).length) {
  const line = (key, title, price) => ({ key, id: 'venomous-abyss-heroic', title, sub: 'Piloted, heroic', price, qty: 1, eta: '3 hours' });
  const state = JSON.stringify({ cart: [line('a', 'Venomous Abyss Heroic', 89), line('b', 'Mythic+ Bundle', 149)], wishlist: [], orders: SEED, user: { name: 'Dana', email: 'dana@example.com' }, promo: '' });
  const again = await sweep({ browser, base, paths: LOGGED_IN, widths: [1500, 390], spa: true, audit, key, init: [(s) => { if (!localStorage.getItem('baseui-overgear')) localStorage.setItem('baseui-overgear', s); }, state] });
  for (const [k, where] of again) { if (!found.has(k)) found.set(k, new Set()); for (const w of where) found.get(k).add(`${w} (logged in)`); }
  more = LOGGED_IN.length;
}
await browser.close();
process.exit(report(known(found, new URL('./audit-baseline.json', import.meta.url), { full: process.argv.length <= 3 }), { name: 'Constitution audit', pages: paths.length + more, clean: 'nothing found', noun: 'finding' }));
