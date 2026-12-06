// The catalog: everything the system knows that an agent may need for a task, as one list to ask instead of files to read.
// Nothing is typed here again: the components and their props come from describe(), the usage from src/usage.js, the rules and the defaults
// from src/constitution/rules.js, the words from the vocabulary, the templates from their registry, the flows from the project.json of every project.
// A rule is tied to a component by what the texts already say (a rule names the component, the usage names the rule), so `component Switch`
// answers with the rules that touch a Switch. tools/find.mjs prints it, tests/find.test.js holds the briefs it must answer.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { projects, root } from './projects.mjs';

/** The words people use for what the system calls otherwise: [word]: the words of the system. Only words that are not a name here. */
export const SYNONYMS = {
  modal: ['dialog'], popup: ['dialog', 'popover'], overlay: ['dialog', 'drawer'], sheet: ['drawer', 'dialog'], sidebar: ['drawer'],
  toggle: ['switch', 'token'], chip: ['token'], tag: ['badge'], pill: ['badge', 'token'], label: ['badge'],
  textfield: ['textinput'], textbox: ['textinput'], field: ['input', 'form'], textarea: ['textareainput'], select: ['selectinput'], picker: ['selectinput', 'calendar'],
  snackbar: ['toast'], notification: ['toast', 'banner'], alert: ['banner', 'alertdialog'], message: ['toast', 'banner'],
  loader: ['spinner', 'skeleton'], loading: ['spinner', 'skeleton'], placeholder: ['skeleton'],
  confirm: ['alertdialog'], confirmation: ['alertdialog'], delete: ['alertdialog'], destructive: ['alertdialog'],
  appointment: ['calendar', 'date'], booking: ['calendar', 'date'], schedule: ['calendar', 'date'], day: ['calendar', 'date'],
  menu: ['dropdown'], kebab: ['dropdown'], stepper: ['wizard', 'progressbar'], steps: ['wizard', 'progressbar'], step: ['wizard', 'progressbar'],
  signin: ['login'], auth: ['login', 'password'], code: ['otp'], pin: ['otp'], stars: ['rating'], review: ['rating'],
  autocomplete: ['autocompleteinput', 'comboboxinput'], typeahead: ['autocompleteinput', 'comboboxinput'], search: ['searchinput'],
  phone: ['mobile'], smartphone: ['mobile'], tabbar: ['bottombar'], header: ['navbar'], topbar: ['navbar'],
  grid: ['table', 'grid'], datagrid: ['table'], rows: ['table', 'list'], empty: ['status'], error: ['status', 'validate'], validation: ['validate', 'error'],
  choose: ['choice'], pick: ['choice', 'choose'], option: ['choice'],
  pay: ['checkout'], payment: ['checkout'], buy: ['checkout', 'cart'], basket: ['cart'], price: ['productcard'],
};

const STOP = new Set('a an and are as at be by can do does for from has have how i in into is it its me my need not of on one or our so that the their them then there this to up use want we what when where which who with you your look like out two three few many some all any each every other more most page screen ui interface make build show'.split(' '));

/** One word, as the search compares it: lower case, without the endings that do not change what it names. */
export const stem = (w) => {
  let s = w.toLowerCase();
  if (s.length > 4 && s.endsWith('ies')) return `${s.slice(0, -3)}y`;
  if (s.length > 5 && s.endsWith('ing')) s = s.slice(0, -3);
  else if (s.length > 4 && s.endsWith('ed')) s = s.slice(0, -2);
  else if (s.length > 3 && s.endsWith('s') && !s.endsWith('ss')) s = s.slice(0, -1);
  return s;
};

/** The words of a text: a camelCase name gives its parts and itself (SelectInput: select, input, selectinput). */
export function words(text) {
  const out = [];
  for (const raw of String(text ?? '').match(/[A-Za-z][A-Za-z0-9]*/g) || []) {
    const parts = raw.replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(' ');
    if (parts.length > 1) out.push(raw.toLowerCase());
    for (const p of parts) if (!STOP.has(p.toLowerCase())) out.push(stem(p));
  }
  return out;
}

const spaced = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
const mentions = (text, name) => new RegExp(`(^|[^A-Za-z])(${name}|${spaced(name)})s?([^A-Za-z]|$)`).test(text);
const first = (text) => String(text || '').split(/(?<=[a-z)])[.:;] /)[0].trim();

/**
 * Builds the catalog from the sources. Pure: the tests pass their own data.
 *   modules     [{ file, exports }]: the modules of the components (their exports carry __docgenInfo)
 *   usage       USAGE of src/usage.js
 *   rules, defaults, vocabulary, templates   the lists of the system
 *   projectList the projects (their `map`); a rule of a project is not read here
 */
export function buildCatalog({ modules = [], usage = {}, rules = [], principles = [], defaults = [], vocabulary = [], templates = [], projectList = [] }) {
  const entries = [];
  const ruleIds = new Set(rules.map((r) => r.id));
  const ruleBody = (r) => `${r.do} ${r.dont}`;

  for (const { file, exports } of modules) {
    for (const [name, c] of Object.entries(exports)) {
      const info = c?.__docgenInfo;
      if (!info) continue;
      const u = usage[name] || null;
      const usageText = u ? [...u.do, ...u.dont].join(' ') : '';
      const named = new Set((usageText.match(/\b[A-Z]\d{1,2}\b/g) || []).filter((id) => ruleIds.has(id)));
      for (const r of rules) if (mentions(ruleBody(r), name)) named.add(r.id);
      const props = Object.entries(info.props || {}).map(([prop, p]) => ({ name: prop, type: p.tsType?.raw || '', default: p.defaultValue?.value ?? null, description: p.description || '', group: p.group || null }));
      entries.push({
        kind: 'component', name, title: name, summary: first(info.description),
        data: { name, file, description: info.description || '', usage: u, rules: rules.filter((r) => named.has(r.id)).map((r) => r.id), defaults: defaults.filter((d) => d.text.some((t) => mentions(t, name))).map((d) => d.id), props },
        fields: [[6, `${name} ${spaced(name)}`], [3, info.description], [2, usageText], [1, props.map((p) => p.name).join(' ')]],
      });
    }
  }
  for (const r of rules) {
    entries.push({
      kind: 'rule', name: r.id, title: `${r.id} ${r.title}`, summary: `Do: ${r.do}`, data: r,
      fields: [[5, r.title], [3, (r.signals || []).join(' ')], [2, `${r.do} ${r.dont}`], [1, r.why]],
    });
  }
  for (const p of principles) {
    entries.push({ kind: 'principle', name: p.id, title: `${p.id} ${p.title}`, summary: p.text, data: p, fields: [[5, p.title], [2, p.text]] });
  }
  for (const d of defaults) {
    entries.push({ kind: 'default', name: d.id, title: d.title, summary: first(d.text[0]), data: d, fields: [[5, `${d.title} ${d.id}`], [2, d.text.join(' ')]] });
  }
  for (const [term, means, not] of vocabulary) {
    entries.push({ kind: 'term', name: term, title: term, summary: means, data: { term, means, not: not || null }, fields: [[5, term], [2, means]] });
  }
  for (const t of templates) {
    const file = `src/templates/${t.category.toLowerCase().replace(/[^a-z]+/g, '-')}.jsx`;
    entries.push({ kind: 'template', name: t.id, title: t.title, summary: t.description, data: { ...t, file, doc: `docs/templates/${t.id}.md` }, fields: [[5, `${t.title} ${t.category}`], [3, t.description], [2, [...Object.keys(t.states || {}), ...(t.scenarios || []).map((s) => s.title)].join(' ')], [1, t.uses.join(' ')]] });
  }
  for (const p of projectList) {
    for (const f of p.map?.flows || []) {
      entries.push({
        kind: 'flow', name: `${p.id}/${f.name}`, title: `${p.name || p.id}: ${f.name}`, summary: f.job,
        data: { project: p.id, about: p.map.about, name: f.name, job: f.job, files: f.files.map((x) => `${p.dir}/${x}`) },
        fields: [[5, f.name], [4, f.job], [1, p.map.about]],
      });
    }
  }

  const df = new Map();
  for (const e of entries) {
    e.index = new Map();
    for (const [weight, text] of e.fields) for (const w of words(text)) if ((e.index.get(w) || 0) < weight) e.index.set(w, weight);
    for (const w of e.index.keys()) df.set(w, (df.get(w) || 0) + 1);
    delete e.fields;
  }
  return { entries, df };
}

/** The synonyms by the stem of their word, as the words of a query are compared. */
const BY_STEM = Object.fromEntries(Object.entries(SYNONYMS).map(([w, to]) => [stem(w), to]));

export const KINDS = ['component', 'rule', 'principle', 'default', 'template', 'flow', 'term'];
/** How many of a kind a search of everything shows: the parts first, then the floor, then what is ready. */
const SHOWN = { component: 6, rule: 5, principle: 1, default: 3, template: 4, flow: 3, term: 2 };

/**
 * What the catalog has for a task, by kind. A query word scores by the weight of the field it is found in and by how rare it is;
 * a word of people (`modal`) also stands for the words of the system (`dialog`), at a lower weight. An entry that answers more of the
 * words of the query stands higher than one that answers one word many times.
 */
export function search(catalog, query, { kind, limit } = {}) {
  const q = [...new Set(words(query))];
  const also = new Map();
  for (const w of q) for (const s of BY_STEM[w] || []) for (const x of words(s)) if (!q.includes(x)) also.set(x, w);
  const n = catalog.entries.length;
  const idf = (w) => Math.log(1 + n / (1 + (catalog.df.get(w) || 0)));
  const scored = [];
  for (const e of catalog.entries) {
    if (kind && e.kind !== kind) continue;
    let score = 0;
    const hit = new Set();
    for (const w of q) if (e.index.has(w)) { score += e.index.get(w) * idf(w); hit.add(w); }
    for (const [w, from] of also) if (e.index.has(w)) { score += 0.6 * e.index.get(w) * idf(w); hit.add(from); }
    if (!score) continue;
    score *= 0.4 + 0.6 * (hit.size / q.length);
    if (e.name.toLowerCase() === query.trim().toLowerCase()) score += 100;
    scored.push({ kind: e.kind, name: e.name, title: e.title, summary: e.summary, score: Math.round(score * 10) / 10 });
  }
  scored.sort((a, b) => b.score - a.score);
  // a kind shows what stands near its own best; a kind whose best is far under the best of all has nothing for this task
  const best = scored[0]?.score || 0;
  const results = {};
  for (const k of kind ? [kind] : KINDS) {
    const all = scored.filter((s) => s.kind === k);
    const of = all.filter((s) => s.score >= all[0].score * 0.4 && s.score >= best * 0.1).slice(0, limit || SHOWN[k]);
    if (of.length) results[k] = of;
  }
  return { query, matchCount: scored.length, results };
}

/** One entry by its kind and name; the name of a component, a rule or a template is not case sensitive. */
export function entry(catalog, kind, name) {
  const of = catalog.entries.filter((e) => e.kind === kind);
  const want = String(name).toLowerCase().replace(/\s+/g, '');
  return of.find((e) => e.name.toLowerCase() === want) || of.find((e) => e.name.toLowerCase().replace(/[\s-]+/g, '') === want.replace(/-/g, '')) || null;
}

/** The names of a kind that are closest to a name that is not there. */
export function suggest(catalog, kind, name) {
  const want = String(name).toLowerCase();
  const near = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i += 1; return i + (a.includes(b) || b.includes(a) ? 3 : 0); };
  return catalog.entries.filter((e) => e.kind === kind).map((e) => [near(e.name.toLowerCase(), want), e.name]).filter(([s]) => s >= 3).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, x]) => x);
}

/** The catalog of this repository. The components are read compiled (`npm run build:js`). */
export async function loadCatalog() {
  const dir = join(root, 'src/components');
  const modules = [];
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.jsx')).sort()) {
    const js = join(dir, f.replace(/x$/, ''));
    if (!existsSync(js)) throw new Error(`src/components/${f} is not built: run \`npm run build:js\``);
    modules.push({ file: `src/components/${f}`, exports: await import(pathToFileURL(js).href) });
  }
  const at = (p) => import(pathToFileURL(join(root, p)).href);
  const [{ USAGE }, { RULES, AGENT_DEFAULTS, PRINCIPLES }, { VOCABULARY }, { TEMPLATES }] = await Promise.all([at('src/usage.js'), at('src/constitution/rules.js'), at('src/constitution/vocabulary.js'), at('src/templates/registry.js')]);
  return buildCatalog({ modules, usage: USAGE, rules: RULES, principles: PRINCIPLES, defaults: AGENT_DEFAULTS, vocabulary: VOCABULARY, templates: TEMPLATES, projectList: projects() });
}
