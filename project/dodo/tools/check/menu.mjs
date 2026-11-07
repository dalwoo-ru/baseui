#!/usr/bin/env node
// The menu of the example, in a real browser: the sections and their tiles are on the page, the page does not scroll sideways on a desktop and on a phone, a tile opens its dialog, a pizza
// is put in the cart with its size and the cart shows what it costs, and the checkout takes the order. Pictures are not waited for (they are linked from a CDN).
//
//   node project/dodo/tools/check/menu.mjs http://localhost:8000
import { launch, ready } from '../../../../tools/lib/sweep.mjs';

const base = (process.argv[2] || 'http://localhost:8000').replace(/\/$/, '');
const url = `${base}/project/dodo/example/index.html`;
const browser = await launch().catch((e) => { console.error(e.message); process.exit(2); });
const problems = [];
const expectThat = (ok, what) => { if (!ok) problems.push(what); };

for (const [width, phone] of [[1440, false], [390, true]]) {
  const page = await (await browser.newContext({ viewport: { width, height: 900 }, hasTouch: phone, reducedMotion: 'reduce' })).newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url);
  await ready(page);
  const where = phone ? 'phone' : 'desktop';
  expectThat((await page.locator('.dd-section').count()) >= 10, `${where}: the menu has fewer than ten sections`);
  expectThat((await page.getByTestId('dd-tile').count()) > 100, `${where}: the menu has too few tiles`);
  expectThat(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${where}: the page scrolls sideways`);
  // a pizza: the tile opens the dialog, the size changes the price, the button puts it in the cart
  await page.locator('.dd-section').first().getByTestId('dd-tile').filter({ hasText: 'Пепперони' }).first().click();
  await page.getByTestId('dd-add').waitFor();
  const small = await page.getByTestId('dd-add').textContent();
  await page.getByRole('radio', { name: '35 см' }).click();
  const big = await page.getByTestId('dd-add').textContent();
  expectThat(small !== big, `${where}: the size does not change the price (${small} / ${big})`);
  await page.getByTestId('dd-add').click();
  await page.getByTestId('dd-checkout').waitFor();
  expectThat((await page.getByTestId('dd-cart-button').textContent()).includes('₽'), `${where}: the cart button does not show the total`);
  await page.getByTestId('dd-checkout').click();
  await page.waitForFunction(() => location.hash === '#/checkout');
  await page.locator('.dd-summary .dd-line').first().waitFor();   // the page is drawn after the hash changes
  expectThat((await page.locator('.dd-summary .dd-line').count()) === 1, `${where}: the checkout does not list the line of the cart`);
  expectThat(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${where}: the checkout scrolls sideways`);
  // Pay with empty fields: the errors are the ones of the fields (captions), the form is novalidate, and the focus goes to the first wrong field; the browser draws no bubble
  expectThat(await page.evaluate(() => document.querySelector('.dd-checkout form').noValidate), `${where}: the form of the checkout is not novalidate`);
  await page.getByRole('button', { name: /Оплатить/ }).click();
  expectThat((await page.getByText('Введите имя').count()) === 1 && (await page.getByText('Введите адрес доставки').count()) === 1, `${where}: Pay with empty fields does not show the errors of the fields`);
  expectThat(await page.evaluate(() => document.activeElement?.closest('.bui-field')?.textContent.includes('Имя')), `${where}: the focus is not on the first wrong field`);
  expectThat(!errors.length, `${where}: errors on the page: ${errors.slice(0, 2).join(' | ')}`);
  await page.close();
}
await browser.close();
if (problems.length) { for (const p of problems) console.log(p); console.log(`\nMenu: ${problems.length} problem${problems.length === 1 ? '' : 's'}.`); process.exit(1); }
console.log('Menu: the sections, the dialog of a pizza, the cart and the checkout work on a desktop and on a phone.');
