#!/usr/bin/env node
// Ask the system instead of reading it: what it has for a task, and one thing in full. The answer is short and ends with the command that reads more.
//
//   npm run find -- "a setting that applies at once"     what the system has for a task: components, rules, defaults, templates, flows of the projects
//   npm run find -- component Switch                      one component: what it is, how to use it, the rules that touch it, its props
//   npm run find -- component Switch --full               and the description of every prop
//   npm run find -- component Card className radius       one fact: these props only, with their types, defaults and descriptions (a prop it has not got is said so)
//   npm run find -- rule U8 | default forms | template checkout-form | flow | term pressed
//   npm run find -- template searchable-table             one template: what it is made of, its states and its scenarios
//   npm run find -- component                             the names of a kind
//   ... --json                                            the same as { type, data }, or { error, code, suggestions }; --kind <kind>, --limit <n> for a search
//
// Ask in English: the texts of the system are English. The data is tools/lib/catalog.mjs (nothing is typed there again).
import { KINDS, entry, loadCatalog, search, suggest } from './lib/catalog.mjs';
import { heldBy, holders } from './lib/rule-holders.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './lib/projects.mjs';

const argv = process.argv.slice(2);
const flag = (name) => { const i = argv.indexOf(name); if (i < 0) return false; argv.splice(i, 1); return true; };
const option = (name) => { const i = argv.indexOf(name); if (i < 0) return null; return argv.splice(i, 2)[1] ?? null; };
const json = flag('--json');
const full = flag('--full');
const kind = option('--kind');
const limit = Number(option('--limit')) || undefined;
const RUN = 'npm run find --';

const out = (type, data, text) => console.log(json ? JSON.stringify({ type, data }, null, 2) : text.join('\n'));
const fail = (code, error, suggestions = []) => {
  if (json) console.log(JSON.stringify({ error, code, suggestions }, null, 2));
  else console.error([error, ...(suggestions.length ? [`Did you mean: ${suggestions.join(', ')}`] : [])].join('\n'));
  process.exit(1);
};
const cut = (s, n = 150) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

if (!argv.length) fail('ERR_NO_QUERY', `Say what you need: ${RUN} "<a task>", or ${RUN} <${KINDS.join('|')}> [name]`);
if (kind && !KINDS.includes(kind)) fail('ERR_UNKNOWN_KIND', `No kind "${kind}"`, KINDS);

const catalog = await loadCatalog().catch((e) => fail('ERR_NOT_BUILT', e.message));
const rule = (id) => entry(catalog, 'rule', id)?.data;

const print = {
  component(c) {
    const lines = [`# ${c.name}`, '', c.description, '', `Source: ${c.file} · import { ${c.name} } from 'baseui-kit'`];
    if (c.usage) lines.push('', 'Do', ...c.usage.do.map((x) => `- ${x}`), '', "Don't", ...c.usage.dont.map((x) => `- ${x}`));
    if (c.rules.length) lines.push('', 'Rules that touch it', ...c.rules.map((id) => `- ${id} ${rule(id).title} (${rule(id).level}). Do: ${full ? rule(id).do : cut(rule(id).do)}`));
    if (c.defaults.length) lines.push('', `Defaults: ${c.defaults.map((d) => `${RUN} default ${d}`).join(' · ')}`);
    lines.push('', 'Props', ...c.props.map((p) => `- ${p.name}: ${p.type}${p.default != null ? ` = ${p.default}` : ''}${full && p.description ? `. ${p.description}` : ''}`));
    if (!full) lines.push('', `The description of every prop: ${RUN} component ${c.name} --full`);
    return lines;
  },
  rule: (r) => [`# ${r.id} ${r.title} (${r.level})`, '', ...(r.asserts ? ['Do', ...holders()[r.id].parts.map((p) => `  ${p.id} ${p.text}${p.heldBy.length ? `  [${p.heldBy.join(', ')}]` : ''}`)] : [`Do: ${r.do}`]), `Don't: ${r.dont.replace(/^Do not /, '')}`, `Why: ${r.why}`, ...(r.verify ? [`Verify: ${r.verify}`] : []), `Held by: ${heldBy(holders()[r.id])} · Source: ${r.source}`, ...(r.signals?.length ? [`A request breaks it when it asks for: ${r.signals.join('; ')}`] : [])],
  principle: (p) => [`# ${p.id} ${p.title}`, '', p.text, '', 'An aim: nothing checks it. It is kept through', ...p.through.map((id) => `- ${id} ${rule(id).title} (${heldBy(holders()[id])})`)],
  default: (d) => [`# ${d.title}`, '', ...d.text.map((x) => `- ${x}`), '', `Serves: ${d.rules.map((id) => `${id} ${rule(id)?.title || ''}`.trim()).join(', ')}`],
  term: (t) => [`# ${t.term}`, '', t.means, ...(t.not ? [`Not: ${t.not}`] : [])],
  template: (t) => [
    `# ${t.title} (${t.category})`, '', t.description, '', `Made of: ${t.uses.join(', ')}`, `Source: ${t.file} · ${t.doc} · shadcn item template-${t.id}`,
    ...(Object.keys(t.states).length ? ['', 'States (the page with other props; opened as templates/frame/?t=<id>&state=<state>)', ...Object.entries(t.states).map(([id, props]) => `- ${id}: ${JSON.stringify(props)}`)] : []),
    ...(t.scenarios.length ? ['', 'Scenarios (what a person does and sees; played by tests/scenarios.test.jsx)', ...t.scenarios.map((s) => `- ${s.title}${s.state ? ` (from the state ${s.state})` : ''}: ${s.steps.map((x) => ('type' in x ? `type "${x.type}" into ${x.into}` : `${Object.keys(x)[0]} "${Object.values(x)[0]}"`)).join(' → ')}`)] : []),
    ...(!Object.keys(t.states).length && !t.scenarios.length ? ['', 'No states or scenarios yet (src/scenario.js says how to give them)'] : []),
  ],
  flow: (f) => [`# ${f.project}: ${f.name}`, '', `The job: ${f.job}`, `The product: ${f.about}`, '', 'Files', ...f.files.map((x) => `- ${x}`)],
};

if (KINDS.includes(argv[0])) {
  const [k, ...rest] = argv;
  // a component may be asked for some of its props only: the words after its name
  const asked = k === 'component' ? rest.splice(1) : [];
  const name = rest.join(' ');
  if (!name) {
    const names = catalog.entries.filter((e) => e.kind === k);
    out(`${k}.list`, names.map((e) => ({ name: e.name, summary: e.summary })), [...names.map((e) => `${e.name}  ${cut(e.summary, 110)}`), '', `One of them: ${RUN} ${k} <name>`]);
  } else {
    const e = entry(catalog, k, name);
    if (!e) fail(`ERR_UNKNOWN_${k.toUpperCase()}`, `No ${k} named "${name}"`, suggest(catalog, k, name));
    if (asked.length) {
      const c = e.data;
      // a name the docs do not list: the signature of the component says whether it takes it by name, passes it on with the rest, or drops it
      const signature = (readFileSync(join(root, c.file), 'utf8').match(new RegExp(`export function ${c.name}\\(\\{([\\s\\S]*?)\\}\\)\\s*\\{`)) || [])[1] || null;
      const howOf = (p) => (signature == null ? 'not documented; its signature could not be read' : new RegExp(`(^|[\\s,])['"]?${p}['"]?\\s*[,=:]|(^|[\\s,])${p}\\s*$`).test(signature) ? 'taken by name, and not documented' : /\.\.\.\w+/.test(signature) ? 'not a prop of its own: it is passed on to the root element with the rest' : 'not taken: the component has no such prop and does not pass the rest on');
      const props = asked.map((p) => c.props.find((x) => x.name.toLowerCase() === p.toLowerCase()) || { name: p, missing: true, how: howOf(p), near: c.props.map((x) => x.name).filter((x) => x.toLowerCase().includes(p.toLowerCase()) || p.toLowerCase().includes(x.toLowerCase())).slice(0, 4) });
      out('component.props', { component: c.name, file: c.file, props }, [
        ...props.map((p) => (p.missing
          ? `${c.name} ${p.name}: ${p.how}${p.near.length ? ` (near: ${p.near.join(', ')})` : ''}`
          : `${c.name} ${p.name}: ${p.type}${p.default != null ? ` = ${p.default}` : ''}${p.description ? `\n  ${p.description}` : ''}`)),
      ]);
    } else out(`${k}.detail`, e.data, print[k](e.data));
  }
} else {
  const query = argv.join(' ');
  const found = search(catalog, query, { kind, limit });
  const HEAD = { component: 'Components', rule: 'Rules (the floor: what must not break)', principle: 'Principles (what the rules are for)', default: 'Defaults', template: 'Templates (a ready page to start from)', flow: 'Flows (how a project does a job like this)', term: 'Words' };
  const lines = [];
  for (const [k, list] of Object.entries(found.results)) {
    lines.push(`${HEAD[k]}`, ...list.map((r) => `  ${k === 'template' ? `${r.name}  ${r.title}` : k === 'flow' || k === 'default' ? r.name : r.title}: ${cut(r.summary)}`), `  → ${RUN} ${k} <name>`, '');
  }
  if (!lines.length) lines.push(`Nothing for "${query}". Say it with other words, or list a kind: ${RUN} component`);
  out('search', found, lines);
}
