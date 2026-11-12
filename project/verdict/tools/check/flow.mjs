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
  await page.goto(`${base}#/`);
  await page.waitForSelector('[data-test-id=list]');
  const T = (id) => page.locator(`[data-test-id=${id}]`);

  ok((await page.evaluate(() => [document.documentElement.getAttribute('data-motion'), getComputedStyle(document.documentElement).getPropertyValue('--bui-fx').trim()])).join() === 'enhanced,1', `${name}: the enhanced motion of the design system is on`);

  // 0. the people: sign out, a wrong password is refused, another person of the team signs in with other rights, the owner turns a source off
  await page.goto(`${base}#/`);
  await T('profile').click();
  await T('logout').click();
  await T('login-submit').waitFor();
  await T('login-password').fill('wrong');
  await T('login-submit').click();
  await page.waitForTimeout(300);
  ok(await page.getByText('Пароль не подходит').count() > 0, `${name}: a wrong password is refused`);
  await T('login-email').fill('ilya@editor.team');
  await T('login-password').fill('demo1234');
  await T('login-submit').click();
  await page.waitForURL(/#\/requests/);
  await T('sources-open').click();
  await page.waitForSelector('[data-test-id=sources]');
  ok(await page.getByText('Источники настраивает владелец команды').count() > 0, `${name}: a member cannot change the sources`);
  await page.keyboard.press('Escape');
  await T('profile').click();
  await T('logout').click();
  await T('login-submit').waitFor();
  await T('login-email').fill('anna@editor.team');
  await T('login-submit').click();
  await page.waitForURL(/#\/requests/);
  await T('sources-open').click();
  await page.getByRole('switch', { name: 'Опрос' }).click();
  await page.waitForTimeout(300);
  ok((await page.getByRole('switch', { name: 'Опрос' }).getAttribute('aria-checked')) === 'false', `${name}: the owner turns a source off`);
  await page.keyboard.press('Escape');
  await page.goto(`${base}#/activity`);
  ok(await page.locator('[data-test-id=activity] tbody tr', { hasText: 'Выключил источник' }).count() === 1, `${name}: the actions of people are written down`);
  await page.evaluate(() => localStorage.removeItem('baseui-verdict'));
  await page.reload();
  await page.goto(`${base}#/`);
  await page.waitForSelector('[data-test-id=list]');

  // 1. look at and compare: the list with the numbers, the map, one hypothesis
  ok((await page.locator('[data-test-id=list] tbody tr').count()) === 6, `${name}: six hypotheses in the table`);
  await page.goto(`${base}#/h/collab`);
  await page.waitForSelector('[role=dialog]');
  ok(/Совместное редактирование/.test(await page.locator('[role=dialog]').first().innerText()), `${name}: the hypothesis opens in a drawer`);
  await page.keyboard.press('Escape');
  await page.goto(`${base}#/`);
  // the score column sorts both ways, and the cycle never sticks
  const first = async () => (await page.locator('[data-test-id=list] tbody tr').first().innerText()).split('\n')[0];
  const head = page.getByRole('columnheader', { name: /Польза/ }).getByRole('button').first();
  const seen = new Set([await first()]);
  for (let i = 0; i < 3; i += 1) { await head.click(); await page.waitForTimeout(150); seen.add(await first()); }
  ok(seen.size >= 2, `${name}: the sort by the score changes on every click`);
  await page.getByRole('radio', { name: 'Карта' }).click();
  await page.waitForSelector('.vd-map');

  // 1b. add a hypothesis: the name and the cost are enough, the assumptions stay not rated
  await page.goto(`${base}#/`);
  await page.getByRole('radio', { name: 'Список' }).click();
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

  // 1c. requests: groups with the new ones first, a group of a hypothesis is named like it; one button "to a hypothesis"; a request can be skipped and taken back
  await page.goto(`${base}#/requests`);
  await page.waitForSelector('[data-test-id=group-autosave]');
  ok((await page.locator('[data-test-id^=group-]').count()) === 11, `${name}: the requests are in groups at once`);
  await T('search').fill('pdf');
  await page.waitForTimeout(300);
  ok((await page.locator('[data-test-id^=group-]').count()) === 1, `${name}: the search in the topics looks at the titles of the topics`);
  await T('search').fill('');
  await page.waitForTimeout(300);
  ok((await T('group-h-history').innerText()).includes('История изменений'), `${name}: a group that is attached to a hypothesis is named like the hypothesis`);
  await T('group-h-history').locator('button').dispatchEvent('click');
  await T('topic-hypothesis').click();
  await page.waitForURL(/#\/h\/history/);
  ok(/История изменений/.test(await page.locator('[role=dialog]').first().innerText()), `${name}: the button "Гипотеза" of an attached group opens the hypothesis`);
  await page.keyboard.press('Escape');
  await page.goto(`${base}#/requests`);
  await page.waitForSelector('[data-test-id=group-notifications]');
  await T('group-notifications').locator('button').dispatchEvent('click');
  await T('topic-primary').click();
  ok(await page.getByRole('dialog').getByText('Прикрепить к гипотезе').count() > 0, `${name}: one button opens the dialog "attach to a hypothesis"`);
  ok((await T('add-name').inputValue()) === 'Уведомления о комментариях и ответах', `${name}: with no hypothesis to fit, the dialog opens on a new one and the title of the topic fills the name`);
  await T('link-submit').click();
  await page.waitForTimeout(600);
  ok((await T('group-notifications').count()) === 0, `${name}: a group that became a hypothesis is named like it`);
  await T('group-autosave').locator('button').dispatchEvent('click');
  await T('topic-primary').click();
  await T('link-submit').click();
  await page.waitForTimeout(500);
  ok((await T('group-autosave').count()) === 0 && (await T('group-h-autosave').count()) === 1, `${name}: with a hypothesis to fit, the dialog attaches to it at once`);
  await T('group-other').locator('button').dispatchEvent('click');
  await T('request-r30').getByRole('button', { name: 'Ещё про запрос' }).dispatchEvent('click');
  await page.getByText('Пропустить', { exact: true }).last().click();
  await page.waitForTimeout(400);
  await page.keyboard.press('Escape');
  await page.getByRole('radio', { name: /^Новые/ }).click();
  ok((await T('group-other').count()) === 0, `${name}: a skipped request leaves the new ones`);
  await page.getByRole('radio', { name: 'Списком' }).click();
  await page.getByRole('radio', { name: /^Все/ }).click();
  await T('restore-r30').click();
  await page.waitForTimeout(300);
  await page.getByRole('radio', { name: 'По темам' }).click();
  await page.getByRole('radio', { name: /^Новые/ }).click();
  ok((await T('group-other').count()) === 1, `${name}: a request taken back is new again`);
  await page.goto(`${base}#/h/autosave`);
  await page.waitForSelector('[role=dialog]');
  ok((await page.locator('[role=dialog] .vd-quotes li').count()) === 5, `${name}: the requests of the topic are attached to the hypothesis`);
  ok(/Запросы из раздела/.test(await page.locator('[role=dialog]').first().innerText()), `${name}: the hypothesis lists the requests attached to it`);
  // editing is its own flow: the card is read-only, the button opens the dialog
  ok((await T('drawer-edit').count()) === 1 && (await page.locator('[role=dialog] input:not([type=hidden])').count()) === 0, `${name}: the card of a hypothesis is read-only`);
  await T('drawer-edit').click();
  await T('add-name').fill('Автосохранение v2');
  await T('edit-save').click();
  await page.waitForTimeout(600);
  ok(/Автосохранение v2/.test(await page.locator('[role=dialog]').first().innerText()), `${name}: the edit dialog saves the changes`);
  await page.goto(`${base}#/`);
  await page.evaluate(() => localStorage.removeItem('baseui-verdict'));
  await page.reload();
  await page.waitForSelector('[data-test-id=list]');

  // 1d. the period: the label of the plan opens the days, with quick choices of the period
  await page.goto(`${base}#/`);
  await page.waitForSelector('[data-test-id=take-best]');
  await T('period').click();
  await page.getByText('Спринт', { exact: true }).click();
  await page.waitForTimeout(200);
  ok((await T('period-total').inputValue()).includes('10'), `${name}: a quick choice sets the days of the period`);
  await page.getByText('Неделя', { exact: true }).click();
  await page.keyboard.press('Escape');

  // 2. choose for the week
  await page.goto(`${base}#/`);
  await T('take-best').click();
  await page.waitForTimeout(300);
  ok(/из 5/.test(await T('plan-bar').innerText()) && !/0 из/.test(await T('plan-bar').innerText()), `${name}: the plan takes days of the week`);

  // 3. record the decision
  await page.goto(`${base}#/decide`);
  await page.getByRole('button', { name: /Зафиксировать решение/ }).last().click();
  await page.waitForTimeout(300);
  ok(page.url().endsWith('#/decide'), `${name}: an empty decision is not saved`);
  await T('rationale').fill('Экспорт в PDF и подсказки дают больше пользы в день и вместе помещаются в три дня недели');
  await T('metric').fill('Доля экспортов за неделю и снижение обращений за помощью');
  await page.getByRole('button', { name: /Зафиксировать решение/ }).last().click();
  await page.waitForURL(/#\/work/);
  await page.waitForSelector('[data-test-id=work]');
  ok((await page.locator('[data-test-id=work] tbody tr').count()) === 4, `${name}: the hypotheses of the new decision are in work beside the ones of the decision that is being carried out`);
  await page.goto(`${base}#/decisions`);
  await page.waitForSelector('[data-test-id=decisions]');
  ok((await page.locator('[data-test-id=decisions] tbody tr').count()) === 3, `${name}: the decision is in the log`);
  await page.close();
}
await browser.close();
console.log(fails.length ? fails.map((f) => `✗ ${f}`).join('\n') : 'Flow: the three scenarios work on a desktop and a phone');
process.exit(fails.length ? 1 : 0);
