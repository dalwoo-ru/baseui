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
  ok((await page.locator('.vd-row').count()) === 6, `${name}: six hypotheses in the list`);
  await page.goto(`${base}#/h/collab`);
  await page.waitForSelector('[role=dialog]');
  ok(/Совместное редактирование/.test(await page.locator('[role=dialog]').first().innerText()), `${name}: the hypothesis opens in a drawer`);
  await page.keyboard.press('Escape');
  await page.goto(base);
  await page.getByRole('radio', { name: 'Карта' }).click();
  await page.waitForSelector('.vd-map');

  // 2. choose for the week
  await page.goto(`${base}#/`);
  await T('take-best').click();
  await page.waitForSelector('.vd-tray');
  ok(/3 дня из 3|3 из 3/.test(await page.locator('.vd-tray').innerText()), `${name}: the plan fills the week`);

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
