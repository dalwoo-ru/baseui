// The catalog an agent asks (tools/lib/catalog.mjs, `npm run find`): the briefs it must answer, and that what it says is real.
// The briefs are jobs from products this repository does not have (a clinic, a bank, a help desk), in the words of a person and not of the system:
// when a brief stops finding its part, the texts of the system (a description, a usage line, a signal of a rule) have lost the words people use.
// A new way to ask that fails is a new brief here, fixed in those texts first and in SYNONYMS only for a word that is not a name of the system.
import { execFileSync } from 'node:child_process';
import { beforeAll, describe, expect, test } from 'vitest';
import { buildCatalog, entry, loadCatalog, search, suggest, words } from '../tools/lib/catalog.mjs';
import * as system from '../src/index.js';
import { TEMPLATES } from '../src/templates/registry.js';
import { RULES_BY_ID } from '../src/constitution/rules.js';

let catalog;
beforeAll(async () => { catalog = await loadCatalog(); });

/** [the brief, { kind: the names that must be among what the search shows }] */
const BRIEFS = [
  ['a setting that applies at once, on or off', { component: ['Switch'], rule: ['U8'] }],
  ['book an appointment: pick a date', { component: ['Calendar', 'DateInput'] }],
  ['confirm before deleting an account', { component: ['AlertDialog'], rule: ['U5'] }],
  ['show the errors of a form next to the fields', { component: ['Form'], rule: ['U16'], default: ['forms'] }],
  ['a modal with a few steps', { component: ['Dialog'], template: ['dialog-wizard'] }],
  ['filters of a list on a phone', { default: ['hug-fill'] }],
  ['choose one plan out of three', { component: ['SelectableCard'], rule: ['U8'] }],   // the usage of SelectableCard names plans; U8 says when it is a Radio
  ['a table of tickets with a search', { component: ['Table'], template: ['searchable-table'] }],
  ['sign in with email and password', { component: ['PasswordInput'], template: ['login-card'] }],
  ['enter the code from the sms', { component: ['OtpInput'] }],
  ['a short message that the transfer was sent', { component: ['ToastProvider'], rule: ['U9'] }],
  ['nothing found: an empty state', { component: ['Status'] }],
  ['a tag that shows the status of a ticket', { component: ['Badge'], term: ['tag, badge'] }],
  ['the buttons at the bottom of a dialog: save and cancel', { component: ['Dialog'], default: ['buttons'] }],   // the default is what names ButtonGroup
  ['what does a loading page look like', { component: ['Skeleton', 'Spinner'] }],
  ['a button that goes to another page', { rule: ['U7'] }],
  ['how far is a heading from its content', { default: ['spacing'] }],
  ['a dashboard of the uptime of services', { template: ['service-monitoring-dashboard'] }],
  ['a list that did not load: try again', { template: ['searchable-table'], rule: ['U4'] }],
];

describe('the briefs', () => {
  test.each(BRIEFS)('%s', (brief, expected) => {
    const { results } = search(catalog, brief);
    for (const [kind, names] of Object.entries(expected)) {
      const shown = (results[kind] || []).map((r) => r.name);
      for (const name of names) expect(shown, `${kind} ${name} for "${brief}"`).toContain(name);
    }
  });
  test('a query that names nothing finds nothing', () => {
    expect(search(catalog, 'zxqv').matchCount).toBe(0);
  });
});

describe('what the catalog says is real', () => {
  test('every described component of the system is in it, with its props', () => {
    const described = Object.entries(system).filter(([, c]) => c?.__docgenInfo).map(([name]) => name);
    expect(described.length).toBeGreaterThan(50);
    for (const name of described) expect([name, entry(catalog, 'component', name)?.data.props.length > 0]).toEqual([name, true]);
  });
  test('a component answers with the rules its texts name, and they exist', () => {
    const sw = entry(catalog, 'component', 'switch').data;
    expect(sw.rules).toContain('U8');
    expect(entry(catalog, 'component', 'Form').data.rules).toEqual(expect.arrayContaining(['U16', 'D18']));
    for (const e of catalog.entries.filter((x) => x.kind === 'component')) for (const id of e.data.rules) expect([e.name, id, !!RULES_BY_ID[id]]).toEqual([e.name, id, true]);
  });
  test('a template is made of components that exist (a renamed component cannot stay in a template)', () => {
    for (const t of TEMPLATES) for (const name of t.uses) expect([t.id, name, name in system]).toEqual([t.id, name, true]);
  });
  test('every flow of every project is found by the words of its own job', () => {
    const flows = catalog.entries.filter((e) => e.kind === 'flow');
    expect(flows.length).toBeGreaterThan(0);
    for (const f of flows) expect([f.name, (search(catalog, f.data.job, { kind: 'flow', limit: 2 }).results.flow || []).some((r) => r.name === f.name)]).toEqual([f.name, true]);
  });
  test('a name that is not there gets the closest ones', () => {
    expect(suggest(catalog, 'component', 'Buttn')).toContain('Button');
    expect(entry(catalog, 'component', 'Buttn')).toBe(null);
  });
});

describe('the parts of the search', () => {
  test('a camelCase name gives its parts and itself; the endings and the small words go', () => {
    expect(words('the SelectInput of settings')).toEqual(['selectinput', 'select', 'input', 'setting']);
  });
  test('the catalog is built from what it is given: a rule is tied to the component its text names', () => {
    const c = buildCatalog({
      modules: [{ file: 'x.jsx', exports: { Knob: Object.assign(() => null, { __docgenInfo: { description: 'Turns a value', props: {} } }) } }],
      rules: [{ id: 'Z1', title: 'One knob', do: 'Use one Knob for one value', dont: 'Do not pair knobs', why: '', signals: [] }],
    });
    expect(entry(c, 'component', 'knob').data.rules).toEqual(['Z1']);
    expect(search(c, 'turn a value').results.component[0].name).toBe('Knob');
  });
});

describe('npm run find', () => {
  const run = (...args) => execFileSync('node', ['tools/find.mjs', ...args, '--json'], { encoding: 'utf8' });
  test('answers as { type, data }, and an unknown name as { error, code, suggestions } with exit 1', () => {
    expect(JSON.parse(run('component', 'Switch')).type).toBe('component.detail');
    expect(JSON.parse(run('a form')).type).toBe('search');
    let failed = null;
    try { run('rule', 'U999'); } catch (e) { failed = JSON.parse(e.stdout); }
    expect(failed.code).toBe('ERR_UNKNOWN_RULE');
  });
});
