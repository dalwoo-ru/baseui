#!/usr/bin/env node
// The three scenarios of Verdict in a browser, on a desktop and on a phone: look at and compare the hypotheses, choose for the week, record the decision and find it in the log.
//
//   node project/verdict/tools/check/flow.mjs http://localhost:8000
import { chromium } from 'playwright';

const base = (process.argv[2] || 'http://localhost:8000').replace(/\/$/, '') + '/project/verdict/example/index.html';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/opt/pw-browsers/chromium' }).catch(() => chromium.launch());
const fails = [];
const ok = (cond, msg) => { if (!cond) fails.push(msg); };

for (const [name, viewport] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
  const page = await browser.newPage({ viewport });
  page.on('pageerror', (e) => fails.push(`${name}: ${e.message}`));
  await page.goto(base);
  await page.waitForSelector('[data-test-id=take-best]');
  const T = (id) => page.locator(`[data-test-id=${id}]`);

  // 1. look at and compare: the list with the numbers, the map, one hypothesis
  ok((await page.locator('[data-test-id=list] tbody tr').count()) === 6, `${name}: six hypotheses in the table`);
  await page.goto(`${base}#/h/collab`);
  await page.waitForSelector('[role=dialog]');
  ok(/Совместное редактирование/.test(await page.locator('[role=dialog]').first().innerText()), `${name}: the hypothesis opens in a drawer`);
  await page.keyboard.press('Escape');
  await page.goto(base);
  // the score column sorts both ways, and the cycle never sticks
  const first = async () => (await page.locator('[data-test-id=list] tbody tr').first().innerText()).split('\n')[0];
  const head = page.getByRole('columnheader', { name: /Польза/ }).getByRole('button').first();
  const seen = new Set([await first()]);
  for (let i = 0; i < 3; i += 1) { await head.click(); await page.waitForTimeout(150); seen.add(await first()); }
  ok(seen.size >= 2, `${name}: the sort by the score changes on every click`);
  await page.getByRole('radio', { name: 'Карта' }).click();
  await page.waitForSelector('.vd-map');

  // 1b. add a hypothesis: the name and the cost are enough, the assumptions stay not rated
  await page.goto(base);
  await T('add-hypothesis').click();
  await page.getByRole('button', { name: 'Добавить', exact: true }).last().click();
  await page.waitForTimeout(300);
  ok(await page.getByText('Назовите гипотезу').count() > 0, `${name}: an empty name is not added`);
  await T('add-name').fill('Экспорт в Word');
  ok(await page.getByText(/Похоже на «Экспорт в PDF»/).count() > 0, `${name}: a similar name is pointed out`);
  await page.getByRole('button', { name: 'Добавить', exact: true }).last().click();
  await page.waitForTimeout(500);
  ok((await page.locator('[data-test-id=list] tbody tr').count()) === 7, `${name}: the new hypothesis is in the table`);
  ok((await page.locator('[data-test-id=list] tbody tr', { hasText: 'Экспорт в Word' }).innerText()).includes('Не оценено'), `${name}: it is marked as not rated`);

  // 2. choose for the week
  await page.goto(`${base}#/`);
  await T('take-best').click();
  await page.waitForTimeout(300);
  ok(/3 из 3/.test(await T('plan-bar').innerText()), `${name}: the plan fills the week`);

  // 3. record the decision
  await page.goto(`${base}#/decide`);
  await page.getByRole('button', { name: /Зафиксировать решение/ }).last().click();
  await page.waitForTimeout(300);
  ok(page.url().endsWith('#/decide'), `${name}: an empty decision is not saved`);
  await T('rationale').fill('Экспорт в PDF и подсказки дают больше пользы в день и вместе помещаются в три дня недели');
  await T('metric').fill('Доля экспортов за неделю и снижение обращений за помощью');
  await page.getByRole('button', { name: /Зафиксировать решение/ }).last().click();
  await page.waitForURL(/#\/log\//);
  ok((await page.locator('[data-test-id=log] > li').count()) === 2, `${name}: the decision is in the log`);
  await page.close();
}
await browser.close();
console.log(fails.length ? fails.map((f) => `✗ ${f}`).join('\n') : 'Flow: the three scenarios work on a desktop and a phone');
process.exit(fails.length ? 1 : 0);
