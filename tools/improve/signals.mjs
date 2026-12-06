#!/usr/bin/env node
// The signals of the self-improvement loop (the skill .claude/skills/improve): numbers read from the repository, the same way every time, for the agent to judge.
// Nothing is stored: it prints JSON and is run again when asked.
//
//   node tools/improve/signals.mjs system            # the design system, and a line for every project
//   node tools/improve/signals.mjs <project>         # one project
//   node tools/improve/signals.mjs <project> --pages # and the share of what is drawn by the system on its pages (opens a browser)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createServer } from 'node:http';
import { projects, root } from '../lib/projects.mjs';
import { CHECKS } from '../check/manifest.mjs';
import { RULES } from '../../src/constitution/rules.js';
import { rowsOf, findings } from '../lib/prop-names.mjs';
import { readLog, lessons } from '../lib/decisions.mjs';
import { holders, unheld } from '../lib/rule-holders.mjs';
import { TEMPLATES } from '../../src/templates/registry.js';
import { pathToFileURL } from 'node:url';

const [what = 'system', ...flags] = process.argv.slice(2);
const read = (p) => readFileSync(join(root, p), 'utf8');
const files = (dir, test) => {
  const out = [];
  const walk = (d) => {
    if (!existsSync(join(root, d))) return;
    for (const f of readdirSync(join(root, d))) {
      const p = `${d}/${f}`;
      if (statSync(join(root, p)).isDirectory()) { if (!['node_modules', 'tests', 'fonts', 'assets'].includes(f)) walk(p); } else if (test(p)) out.push(p);
    }
  };
  walk(dir);
  return out;
};
// the sources: .jsx, and .js with no .jsx beside it (a compiled .js is not a source)
const sources = (dir) => files(dir, (p) => p.endsWith('.jsx') || (p.endsWith('.js') && !existsSync(join(root, `${p}x`))));
const kb = (p) => Math.round(statSync(join(root, p)).size / 1024);

// ---- the components and their props (from describe())
function components() {
  const out = {};
  for (const f of files('src/components', (p) => p.endsWith('.jsx'))) {
    for (const m of read(f).matchAll(/describe\(\s*(\w+),\s*(?:'[^']*'|"[^"]*"|`[^`]*`),\s*\{([\s\S]*?)\n\}\);/g)) out[m[1]] = (m[2].match(/^\s{2}\w+:\s*\[/gm) || []).length;
  }
  return out;
}

// ---- the CSS of a project: what it overrides of the system, and how much of its values are tokens
function cssOf(dir) {
  const decls = { spacing: [0, 0], radius: [0, 0], color: [0, 0], type: [0, 0] };   // [from tokens, raw]
  const overrides = {};
  const overrideProps = {};   // what the overrides set, by component: the prop or the hook the component has not got
  let numbersInSpacing = 0;
  for (const f of files(dir, (p) => extname(p) === '.css')) {
    const css = read(f).replace(/\/\*[\s\S]*?\*\//g, '');
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      for (const [, c] of m[1].matchAll(/\.bui-([a-z0-9]+(?:-[a-z0-9]+)*?)(?=__|--|[^a-z0-9-]|$)/g)) {
        overrides[c] = (overrides[c] || 0) + 1;
        for (const d of m[2].matchAll(/([\w-]+)\s*:/g)) (overrideProps[c] ||= new Set()).add(d[1]);
      }
      for (const d of m[2].matchAll(/([\w-]+)\s*:\s*([^;]+)/g)) {
        const [prop, value] = [d[1], d[2].trim()];
        const kind = /^(gap|row-gap|column-gap|padding|margin)/.test(prop) ? 'spacing' : /radius/.test(prop) ? 'radius' : /^(color|background|border-color|fill|stroke)/.test(prop) ? 'color' : /^font(-size)?$/.test(prop) ? 'type' : null;
        if (!kind || /^(0|auto|none|inherit|transparent|currentColor|unset)$/.test(value)) continue;
        const token = /var\(--bui-/.test(value);
        decls[kind][token ? 0 : 1] += 1;
        if (kind === 'spacing' && /var\(--bui-spacing-/.test(value)) numbersInSpacing += 1;   // a step of the scale where a relation could stand
      }
    }
  }
  const share = (k) => { const [t, r] = decls[k]; return t + r ? Math.round((100 * t) / (t + r)) : null; };
  return {
    tokenShare: Object.fromEntries(Object.keys(decls).map((k) => [k, share(k)])),
    rawValues: Object.fromEntries(Object.keys(decls).map((k) => [k, decls[k][1]])),
    spacingStepsNotRelations: numbersInSpacing,
    overridesOfSystem: Object.fromEntries(Object.entries(overrides).sort((a, b) => b[1] - a[1])),
    overrideProps: Object.fromEntries(Object.entries(overrideProps).map(([c, set]) => [c, [...set].sort()])),
  };
}

// ---- a project
function project(p) {
  const src = sources(p.dir);
  const imports = new Set();
  for (const f of src) for (const m of read(f).matchAll(/from\s+['"][^'"]*src\/components\/(\w+)\.jsx?['"]/g)) imports.add(m[1]);
  const own = files(`${p.dir}/components`, (f) => f.endsWith('.jsx'));
  let rules = 0;
  if (existsSync(join(root, p.dir, 'constitution/rules.js'))) rules = (read(`${p.dir}/constitution/rules.js`).match(/^\s*id:\s*'/gm) || []).length;
  const lines = (f) => read(f).split('\n').length;
  return {
    id: p.id,
    flows: (p.map?.flows || []).map((f) => ({ name: f.name, files: f.files.length, lines: f.files.reduce((s, x) => s + (existsSync(join(root, p.dir, x)) ? lines(`${p.dir}/${x}`) : 0), 0) })),
    systemComponentsUsed: imports.size,
    ownComponents: own.length,
    ownRules: rules,
    sourceLines: src.reduce((s, f) => s + lines(f), 0),
    checks: (p.checks || []).map((c) => `${c.name} ${c.cost}s`),
    css: cssOf(p.dir),
  };
}

// ---- the share of the visible elements of a page that the system draws (inside a [data-slot])
async function drawnBySystem(p) {
  const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png' };
  const server = createServer((req, res) => {
    try {
      let file = join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
      if (statSync(file).isDirectory()) file = join(file, 'index.html');
      res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(readFileSync(file));
    } catch { res.writeHead(404).end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { launch, openPage, ready } = await import('../lib/sweep.mjs');
  const browser = await launch();
  const pages = [p.entries?.example, ...((p.fixtures?.breadcrumbs) || [])].filter(Boolean);
  const out = {};
  for (const path of pages) {
    for (const width of [1440, 390]) {
      const page = await openPage(browser, { width, touch: width < 500 });
      await page.goto(`http://127.0.0.1:${server.address().port}/${p.dir}/${path}`);
      await ready(page, 400);
      out[`${path} @${width}`] = await page.evaluate(() => {
        const shown = [...document.body.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !['SCRIPT', 'STYLE', 'path', 'g'].includes(e.tagName); });
        return Math.round((100 * shown.filter((e) => e.closest('[data-slot]')).length) / shown.length);
      });
      await page.close();
    }
  }
  await browser.close();
  server.close();
  return out;
}

const all = projects();
if (what === 'system') {
  const props = components();
  // the names of the props (tools/lib/prop-names.mjs; a test holds it at none): the compiled components are read
  const modules = [];
  for (const f of files('src/components', (p) => p.endsWith('.js') && existsSync(join(root, `${p}x`)))) modules.push(await import(pathToFileURL(join(root, f)).href).catch(() => ({})));
  const names = findings(rowsOf(modules));
  const used = new Set();
  for (const p of all) for (const f of sources(p.dir)) for (const m of read(f).matchAll(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*src\/(?:components\/\w+|index)\.jsx?['"]/g)) m[1].split(',').forEach((n) => used.add(n.trim().split(' as ')[0]));
  const agents = read('AGENTS.md').split('\n').length;
  console.log(JSON.stringify({
    components: Object.keys(props).length,
    propNames: { described: rowsOf(modules).length, findings: names },
    propsMost: Object.entries(props).sort((a, b) => b[1] - a[1]).slice(0, 8),
    componentsNoProjectUses: Object.keys(props).filter((c) => !used.has(c)).sort(),
    rules: { all: RULES.length, must: RULES.filter((r) => r.level === 'must').length, checkedByTool: RULES.filter((r) => r.check && r.check !== 'review').length,
      // who holds a rule, read from the code (tools/lib/rule-holders.mjs): a rule in `readerAlone` is kept only by someone who looks at the screen
      heldByAudit: Object.values(holders()).filter((h) => h.audit).length, heldByLint: Object.values(holders()).filter((h) => h.lint.length).length, readerAlone: unheld() },
    // how many of the templates can be opened in a state and are played as a scenario (src/scenario.js): the rest show the filled page only
    templates: { all: TEMPLATES.length, withStates: TEMPLATES.filter((t) => Object.keys(t.states).length).length, withScenarios: TEMPLATES.filter((t) => t.scenarios.length).length, scenarios: TEMPLATES.reduce((n, t) => n + t.scenarios.length, 0) },
    // the lessons by class (decisions.jsonl): where the person chose otherwise than the agent recommended
    lessons: Object.fromEntries(Object.entries(lessons(readLog()).reduce((n, r) => ({ ...n, [r.class]: (n[r.class] || 0) + 1 }), {}))),
    instructions: { agentsLines: agents, agentsBytes: Buffer.byteLength(read('AGENTS.md')), constitutionLines: read('CONSTITUTION.md').split('\n').length },
    weight: { iconSetsKB: files('lib/icons', () => true).reduce((s, f) => s + kb(f), 0), libKB: files('lib', (f) => !f.startsWith('lib/icons')).reduce((s, f) => s + kb(f), 0), componentsCssKB: kb('src/components.css') },
    checks: { count: CHECKS.length, seconds: CHECKS.reduce((s, c) => s + (c.cost || 0), 0) },
    // where the system is fought: the components that are restyled from outside, in how many projects, and what is set on them.
    // A component at the top with the same properties in two places lacks a prop; `flex`, `display` and `position` alone are a component placed with no class of its own
    gaps: (() => {
      const by = {};
      for (const p of all) {
        const css = cssOf(p.dir);
        for (const [c, n] of Object.entries(css.overridesOfSystem)) {
          by[c] ||= { component: c, rules: 0, projects: 0, sets: new Set() };
          by[c].rules += n; by[c].projects += 1;
          for (const x of css.overrideProps[c] || []) by[c].sets.add(x);
        }
      }
      return Object.values(by).sort((a, b) => b.projects - a.projects || b.rules - a.rules).map((g) => ({ ...g, sets: [...g.sets].sort() }));
    })(),
    projects: all.map((p) => { const x = project(p); return { id: x.id, systemComponentsUsed: x.systemComponentsUsed, ownComponents: x.ownComponents, ownRules: x.ownRules, tokenShare: x.css.tokenShare, overridesOfSystem: Object.values(x.css.overridesOfSystem).reduce((a, b) => a + b, 0), topOverrides: Object.entries(x.css.overridesOfSystem).slice(0, 5) }; }),
  }, null, 2));
} else {
  const p = all.find((x) => x.id === what);
  if (!p) { console.error(`no project ${what}: ${all.map((x) => x.id).join(', ')}`); process.exit(1); }
  const out = { ...project(p), map: p.map };
  if (flags.includes('--pages')) out.drawnBySystemPercent = await drawnBySystem(p);
  console.log(JSON.stringify(out, null, 2));
}
