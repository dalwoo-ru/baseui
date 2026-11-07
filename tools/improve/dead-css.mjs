#!/usr/bin/env node
// Finds the dead rules of the CSS of a project: a rule that changes nothing on any page it is drawn on. It opens the pages of the project (`crawl` in its project.json: the page, the routes,
// and a `seed` that puts the app in a state worth looking at; each page is opened with it and without it), at a desktop and at a phone, and for every rule of the project's stylesheets that matches an element, takes the rule
// away for a moment and compares the computed values of the properties it sets. No difference on any page and width: the rule is dead here (the value is already what it sets, or another rule wins anyway).
//
//   node tools/improve/dead-css.mjs <project>          # a list, with the file and the line
//   node tools/improve/dead-css.mjs <project> --json
//
// What it cannot see: a rule that matters only in a state the crawl does not reach (a dialog not opened, a drag), and the rules with :hover, :focus, :active or a pseudo-element, which are left out.
// "Never matched" is listed apart: it may be a state not reached, or a leftover. Read the list, do not delete it blind.
import { createServer } from 'node:http';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { extname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { projects, root } from '../lib/projects.mjs';
import { launch, openPage, ready, pool } from '../lib/sweep.mjs';

const args = process.argv.slice(2);
const json = args.includes('--json');
const id = args.find((a) => !a.startsWith('--'));
const project = projects().find((p) => p.id === id);
if (!project?.crawl) { console.error(`usage: node tools/improve/dead-css.mjs <project> (one with a \`crawl\` in its project.json: ${projects().filter((p) => p.crawl).map((p) => p.id).join(', ')})`); process.exit(1); }

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png' };
const server = createServer((req, res) => {
  try {
    let file = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (statSync(file).isDirectory()) file = join(file, 'index.html');
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(readFileSync(file));
  } catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/${project.dir}/${project.crawl.page}`;
const seed = project.crawl.seed ? (await import(pathToFileURL(join(root, project.dir, project.crawl.seed)).href)).default : null;

/** In the page: for each rule of the project's sheets, how many elements it matches and whether taking it away changes the computed values of its properties. */
const ANALYZE = ({ prefix }) => {
  const off = document.createElement('style');
  off.textContent = '*,*::before,*::after{transition:none!important;animation:none!important}';
  document.head.append(off);
  const skip = /:hover|:focus|:active|:visited|:target|::|:before|:after|:-webkit|:autofill|:user-/;
  const out = {};
  const walk = (rules, parent, path, file) => {
    for (let i = 0; i < rules.length; i += 1) {
      const rule = rules[i];
      const key = `${file}|${path}${i}`;
      if (rule instanceof CSSMediaRule) { if (matchMedia(rule.conditionText).matches) walk(rule.cssRules, rule, `${path}${i}.`, file); continue; }
      if (rule instanceof CSSSupportsRule || (typeof CSSLayerBlockRule !== 'undefined' && rule instanceof CSSLayerBlockRule)) { walk(rule.cssRules, rule, `${path}${i}.`, file); continue; }
      if (!(rule instanceof CSSStyleRule)) continue;
      const selector = rule.selectorText;
      if (skip.test(selector)) { out[key] = { selector, skipped: true }; continue; }
      let els = [];
      try { els = [...document.querySelectorAll(selector)]; } catch { continue; }
      if (!els.length) { out[key] = { selector, matched: 0 }; continue; }
      // transitions and animations are switched off while reading, so a rule that only sets them cannot be judged
      const props = [...rule.style].filter((p) => !/^(transition|animation)/.test(p));
      if (!props.length) { out[key] = { selector, skipped: true }; continue; }
      const sample = els.slice(0, 12);
      const read = () => sample.map((e) => { const c = getComputedStyle(e); return props.map((p) => c.getPropertyValue(p)).join('|'); }).join('||');
      const before = read();
      const text = rule.cssText;
      parent.deleteRule(i);
      const after = read();
      parent.insertRule(text, i);
      out[key] = { selector, matched: els.length, effective: before !== after, props: props.length };
    }
  };
  for (const sheet of document.styleSheets) {
    if (!sheet.href || !sheet.href.includes(prefix)) continue;
    let rules; try { rules = sheet.cssRules; } catch { continue; }
    walk(rules, sheet, '', new URL(sheet.href).pathname);
  }
  off.remove();
  return out;
};

const browser = await launch();
const widths = [[1440, false], [390, true]];
// with a seed every page is opened twice: in the state of the seed and as it starts (a visitor who is not signed in has other rules at work)
const states = seed ? [true, false] : [false];
const jobs = widths.flatMap(([width, touch]) => states.flatMap((seeded) => project.crawl.routes.map((route) => ({ width, touch, route, seeded }))));
const seen = new Map();   // key -> { selector, file, matched, effective }
const pages = new Map();  // one page per width, kept for its routes
let skipped = 0;
await pool(jobs, 3, async ({ width, touch, route, seeded }) => {
  const page = await openPage(browser, { width, touch });
  try {
    await page.goto(`${base}#/`);
    if (seeded) { await seed(page); await page.reload(); }
    await page.goto(`${base}${route}`);
    await page.reload();
    await ready(page, 300);
    const result = await page.evaluate(ANALYZE, { prefix: `/${project.dir}/` });
    for (const [key, r] of Object.entries(result)) {
      const was = seen.get(key) || { selector: r.selector, matched: 0, effective: false };
      if (r.skipped) { seen.set(key, { ...was, skipped: true }); continue; }
      seen.set(key, { ...was, matched: was.matched + (r.matched || 0), effective: was.effective || !!r.effective, skipped: false });
    }
  } catch (e) { skipped += 1; console.error(`skipped ${route} @${width}: ${e.message.split('\n')[0]}`); } finally { await page.close(); }
});
await browser.close();
server.close();

// the line of a rule: the lines of its file that have all the classes of its selector, taken in the order of the rules (two rules of one selector get two lines)
const files = new Map();
const used = new Map();
const lineOf = (key, selector) => {
  const file = key.split('|')[0];
  if (!files.has(file)) files.set(file, existsSync(join(root, file)) ? readFileSync(join(root, file), 'utf8').split('\n') : []);
  const tokens = selector.match(/\.[\w-]+|\[[^\]]+\]|#[\w-]+/g) || [];
  const has = (l, t) => (t.startsWith('[') ? l.replace(/'/g, '"').includes(t.replace(/'/g, '"')) : new RegExp(`${t.replace(/[.#]/g, '\\$&')}(?![\\w-])`).test(l));
  const at = [];
  files.get(file).forEach((l, i) => { if (tokens.length && tokens.every((t) => has(l, t))) at.push(i + 1); });
  const k = `${file}|${selector}`;
  const n = used.get(k) || 0;
  used.set(k, n + 1);
  const line = at[Math.min(n, at.length - 1)];
  return `${file.replace(/^\//, '')}${line ? `:${line}` : ''}`;
};
const all = [...seen.entries()];
const lines = new Map(all.map(([k, r]) => [k, lineOf(k, r.selector)]));   // in the order of the document: the first rule of a selector gets the first line
const checked = all.filter(([, r]) => !r.skipped && r.matched > 0);
const dead = checked.filter(([, r]) => !r.effective);
const never = all.filter(([, r]) => !r.skipped && r.matched === 0);
if (json) {
  console.log(JSON.stringify({ project: project.id, rules: all.length, checked: checked.length, dead: dead.map(([k, r]) => ({ at: lines.get(k), selector: r.selector })), neverMatched: never.map(([k, r]) => ({ at: lines.get(k), selector: r.selector })), skippedRoutes: skipped }, null, 2));
} else {
  console.log(`${project.id}: ${all.length} rules in the sheets of the project; ${checked.length} matched on the pages (${jobs.length} loads), ${all.filter(([, r]) => r.skipped).length} left out (hover, focus, pseudo-elements)`);
  console.log(`\nDead here (match, and change nothing at a desktop or at a phone): ${dead.length}`);
  for (const [k, r] of dead) console.log(`  ${lines.get(k)}  ${r.selector.slice(0, 110)}`);
  console.log(`\nNever matched (a state the crawl does not reach, or a leftover): ${never.length}`);
  for (const [k, r] of never.slice(0, 60)) console.log(`  ${lines.get(k)}  ${r.selector.slice(0, 110)}`);
  if (never.length > 60) console.log(`  … and ${never.length - 60} more (--json)`);
}
