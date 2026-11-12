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

  // 1. the hypotheses that wait for a decision, all of them, one hypothesis
  ok((await page.locator('[data-test-id=list] tbody tr').count()) === 12, `${name}: the page opens on all twelve hypotheses`);
  await page.getByRole('radio', { name: /^Ждут/ }).click();
  ok((await page.locator('[data-test-id=list] tbody tr').count()) === 4, `${name}: four hypotheses wait for a decision`);
  await page.getByRole('radio', { name: /^Все/ }).click();
  // the decision is a tag with a menu; the search looks at the names
  await T('decision-history').locator('button').first().dispatchEvent('click');
  ok(await page.getByText('Снять решение', { exact: true }).count() > 0, `${name}: the tag of a decision opens the menu of decisions`);
  await page.keyboard.press('Escape');
  await T('search').fill('шаблон');
  await page.waitForTimeout(300);
  ok((await page.locator('[data-test-id=list] tbody tr').count()) === 1, `${name}: the search finds a hypothesis by its name`);
  await T('search').fill('');
  await page.waitForTimeout(300);
  await page.goto(`${base}#/h/collab`);
  await page.waitForSelector('[role=dialog]');
  ok(/Совместное редактирование/.test(await page.locator('[role=dialog]').first().innerText()), `${name}: the hypothesis opens in a drawer`);
  await page.keyboard.press('Escape');
  await page.goto(`${base}#/`);
  // the score column sorts both ways, and the cycle never sticks
  const first = async () => (await page.locator('[data-test-id=list] tbody tr').first().innerText()).split('\n')[0];
  const head = page.getByRole('columnheader', { name: /Оценка/ }).getByRole('button').first();
  const seen = new Set([await first()]);
  for (let i = 0; i < 3; i += 1) { await head.click(); await page.waitForTimeout(150); seen.add(await first()); }
  ok(seen.size >= 2, `${name}: the sort by the score changes on every click`);

  // 1b. add a hypothesis: the name and the cost are enough, the assumptions stay not rated
  await page.goto(`${base}#/`);
  await page.getByRole('radio', { name: /^Ждут/ }).click();
  await T('add-hypothesis').click();
  await page.getByRole('button', { name: 'Добавить', exact: true }).last().click();
  await page.waitForTimeout(300);
  ok(await page.getByText('Назовите гипотезу').count() > 0, `${name}: an empty name is not added`);
  await T('add-name').fill('Экспорт в Word');
  ok(await T('add-twin').getByText('Экспорт в PDF').count() > 0, `${name}: a similar name is pointed out`);
  await T('add-emoji').click();
  await page.getByRole('button', { name: '🚀' }).click();
  await page.getByRole('button', { name: 'Добавить', exact: true }).last().click();
  await page.waitForTimeout(500);
  ok((await page.locator('[data-test-id=list] tbody tr', { hasText: 'Экспорт в Word' }).innerText()).includes('🚀'), `${name}: the emoji that was chosen stands before the name`);
  ok((await page.locator('[data-test-id=list] tbody tr').count()) === 5, `${name}: the new hypothesis waits for a decision`);
  ok((await page.locator('[data-test-id=list] tbody tr', { hasText: 'Экспорт в Word' }).innerText()).includes('Не оценено'), `${name}: it is marked as not rated`);

  // 1c. requests: groups with the new ones first, a group of a hypothesis is named like it; one button "to a hypothesis"; a request can be skipped and taken back
  await page.goto(`${base}#/requests`);
  await page.waitForSelector('[data-test-id=group-autosave]');
  ok((await page.locator('[data-test-id^=group-]').count()) === 17, `${name}: the requests are in groups at once`);
  // the counter of a topic is red while it has unread requests, and grey once they are read; a topic that is attached takes its new requests by itself
  const badge = (id) => T(id).locator('.bui-badge').first();
  ok((await badge('group-h-sharing').getAttribute('data-variant')) === 'critical', `${name}: a topic with unread requests has a red counter`);
  await T('group-h-sharing').locator('button').dispatchEvent('click');
  await page.waitForTimeout(300);
  ok((await badge('group-h-sharing').getAttribute('data-variant')) === 'secondary', `${name}: the counter turns grey when the requests are read`);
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
  await page.getByRole('radio', { name: /^Без гипотезы/ }).click();
  ok((await T('request-r30').count()) === 0, `${name}: a skipped request leaves the new ones`);
  await page.getByRole('radio', { name: 'Списком' }).click();
  await page.getByRole('radio', { name: /^Все/ }).click();
  await T('request-menu-r30').scrollIntoViewIfNeeded();
  await T('request-menu-r30').dispatchEvent('click');
  await page.getByText('Вернуть в новые', { exact: true }).dispatchEvent('click');
  await page.waitForTimeout(300);
  await page.getByRole('radio', { name: 'По темам' }).click();
  await page.getByRole('radio', { name: /^Без гипотезы/ }).click();
  await T('group-other').locator('button').dispatchEvent('click');
  await page.getByText('Спасибо, всё работает хорошо').first().waitFor();
  ok((await page.getByText('Спасибо, всё работает хорошо').count()) >= 1, `${name}: a request taken back is new again`);
  // a topic that is attached takes its new requests by itself: three of the nine of "sharing" were never attached by hand
  await page.goto(`${base}#/h/sharing`);
  await page.waitForSelector('[role=dialog]');
  ok(/Запросы · 9/.test(await page.locator('[role=dialog]').first().innerText()), `${name}: the requests of an attached topic are attached by themselves`);
  await page.keyboard.press('Escape');
  await page.goto(`${base}#/h/autosave`);
  await page.waitForSelector('[role=dialog]');
  ok((await page.locator('[role=dialog] .vd-card__quotes li').count()) === 6, `${name}: the requests of the topic are attached to the hypothesis`);
  ok(/Запросы · 6/.test(await page.locator('[role=dialog]').first().innerText()), `${name}: the hypothesis lists the requests attached to it`);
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

  // 2. decide about a hypothesis: do it, do not, wait for more signals; the decision is in the card and in the list
  await page.goto(`${base}#/h/pdf`);
  await page.waitForSelector('[role=dialog]');
  await T('drawer-decide').click();
  await T('decision-save').waitFor();
  ok(await T('decision-save').isDisabled(), `${name}: a decision cannot be written before one is chosen`);
  await page.getByRole('button', { name: 'Делаем', exact: true }).click();
  await T('decision-note').fill('Нужно часто и делается за день');
  await T('decision-save').click();
  await page.waitForTimeout(500);
  ok(/Делаем/.test(await page.locator('[role=dialog]').first().innerText()), `${name}: the decision is in the card`);
  await page.goto(`${base}#/`);
  await page.waitForSelector('[data-test-id=list]');
  await page.getByRole('radio', { name: /^Ждут/ }).click();
  ok((await page.locator('[data-test-id=list] tbody tr').count()) === 3, `${name}: a hypothesis that is decided leaves the ones that wait`);
  await page.getByRole('radio', { name: /^Все/ }).click();
  ok((await page.locator('[data-test-id=list] tbody tr', { hasText: 'Экспорт в PDF' }).innerText()).includes('Делаем'), `${name}: the list of all shows the decision`);

  // 3. planning: what the team does waits for a sprint, goes into one, and comes out of it
  await page.goto(`${base}#/planning`);
  await T('plan-wait').waitFor();
  ok((await T('plan-wait').locator('[data-test-id^=plan-row-]').count()) === 3, `${name}: the hypotheses that the team does wait for a sprint`);
  await T('plan-add-pdf').click();
  await page.locator('[role=menuitem], [role=option]').filter({ hasText: 'Спринт 26' }).click();
  await page.waitForTimeout(400);
  ok((await T('plan-sprint-s26').innerText()).includes('Экспорт в PDF') && (await T('plan-wait').locator('[data-test-id^=plan-row-]').count()) === 2, `${name}: a hypothesis goes into a sprint`);
  await T('plan-menu-pdf').click();
  await page.getByText('Убрать из спринта', { exact: true }).click();
  await page.waitForTimeout(400);
  ok((await T('plan-wait').locator('[data-test-id^=plan-row-]').count()) === 3, `${name}: a hypothesis comes out of a sprint and waits again`);
  // automatic planning places what waits; a sprint is sent to the task manager and says so, disabled, until it changes
  await T('plan-auto').click();
  await page.waitForTimeout(400);
  ok((await T('plan-wait').locator('[data-test-id^=plan-row-]').count()) === 0, `${name}: the automatic planning places the hypotheses that wait`);
  await T('plan-sync-s25').click();
  await page.waitForTimeout(300);
  ok((await T('plan-sync-s25').isDisabled()) && (await T('plan-sync-s25').innerText()).includes('Синхронизировано с таск-менеджером'), `${name}: a sprint that was sent says it is synchronized`);
  await page.close();
}
await browser.close();
console.log(fails.length ? fails.map((f) => `✗ ${f}`).join('\n') : 'Flow: the requests, the hypotheses and the decisions work on a desktop and a phone');
process.exit(fails.length ? 1 : 0);
