#!/usr/bin/env node
// Builds CONSTITUTION.md (the rules and the agent protocol, for people and agents) and AGENTS.md (the short instruction agents read first)
// from src/constitution/rules.js, the single source.
//
//   node tools/build/constitution.mjs
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { AGENT_DEFAULTS, AGENT_PROTOCOL, CATEGORIES, CONSTITUTION_VERSION, PRINCIPLES, RETIRED, RULES } from '../../src/constitution/rules.js';
import { ruleMarkdown } from './constitution-markdown.mjs';
import { PRODUCT_LADDER, VOCABULARY_LINES } from '../../src/constitution/vocabulary.js';
import { ontologyLines, WHERE, DECISIONS, CHANGING_THE_SYSTEM } from '../../src/constitution/ontology.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const musts = RULES.filter((r) => r.level === 'must').length;

const md = [
  '# baseui design constitution',
  '',
  `Version ${CONSTITUTION_VERSION}. ${RULES.length} rules in ${CATEGORIES.length} groups (${musts} must, ${RULES.length - musts} should): what to do and what not to do so that an interface is at least acceptable. Generated from \`src/constitution/rules.js\`; the same rules are on the Foundations / Constitution page.`,
  '',
  'A **must** protects people and is always reported. A **should** is a strong default: keep it, or say why not.',
  '',
  '## For agents: when a request breaks a rule',
  '',
  ...AGENT_PROTOCOL.map((step) => (/^\d\./.test(step) ? step : `- ${step}`)),
  '',
  '## For agents: defaults when you generate',
  '',
  ...AGENT_DEFAULTS.flatMap((d) => [`### ${d.title}`, '', ...d.text.map((t) => `- ${t}`), '']),
  '## For agents: the banner',
  '',
  '```jsx',
  "import { ConstitutionBanner } from 'baseui-kit';",
  '',
  '<ConstitutionBanner violations={[',
  "  { id: 'H2', note: 'Captions are 10px' },",
  ']} />',
  '```',
  '',
  'The warning in the answer follows this shape:',
  '',
  '> **Design constitution: this request breaks 1 rule.**',
  '> - **H2 Readable type** — Do: body text 14px or more, 12px is the floor. Don’t: set text below 12px. The captions are 10px.',
  '> I built it as asked and put a banner across the top of the prototype. Compliant version: …',
  '',
];
md.push('## Principles', '', 'What the rules are for. A principle is an aim: nothing checks it, it is kept through the rules named under it, and it is what decides where the rules are silent.', '', ...PRINCIPLES.flatMap((p) => [`- **${p.id} ${p.title}.** ${p.text}. Kept through ${p.through.join(', ')}`]), '');
for (const c of CATEGORIES) {
  md.push(`## ${c.title}`, '', c.lead, '');
  for (const r of RULES.filter((x) => x.category === c.id)) {
    md.push(...ruleMarkdown(r));
  }
}
md.push('## Vocabulary', '', 'The words of the system. A word means this and nothing else, in a request, in a prop and in a changelog.', '', ...VOCABULARY_LINES.map((l) => `- ${l}`), '');
md.push('## Changing the system', '', 'For whoever changes a rule, a check or a component of the system itself.', '', ...CHANGING_THE_SYSTEM.map((l) => `- ${l}`), '');
md.push('## Retired ids', '', 'These ids were rules and are not any more; an id is never reused.', '', ...Object.entries(RETIRED).map(([id, why]) => `- \`${id}\`: ${why}`), '');
await writeFile(join(root, 'CONSTITUTION.md'), `${md.join('\n')}\n`);
// the page of the docs is a pointer: one text of the rules, not two
if (existsSync(join(root, 'docs', 'foundations'))) await writeFile(join(root, 'docs', 'foundations', 'constitution.md'), '# Constitution\n\nThe rules of the system are one text: [CONSTITUTION.md](../../CONSTITUTION.md) at the root of the repository (`npm run find -- rule <id>` reads one).\n\nLive page: https://baseuikit.vercel.app/#/foundations/constitution\n');

const agents = [
  '# Instructions for agents',
  '',
  ...ontologyLines(),
  '## Where things live',
  '',
  ...WHERE.map((l) => `- ${l}`),
  '',
  '## Building with the system',
  '',
  '- Build with the components and the tokens of the system. The lines below are the defaults to keep in mind; each is held by a check that says what to write instead, and its full text is `npm run find -- default <id>`',
  ...AGENT_DEFAULTS.map((d) => `  - ${d.brief} (\`${d.id}\`)`),
  '- When doing exactly what a request asks breaks a rule of the constitution: build it as asked, begin your answer with a warning (the id and the title of the rule, its Do and Don\'t, the compliant version in one sentence) and put `<ConstitutionBanner violations={[{ id: \'H2\', note: \'…\' }]} />` at the top of the page; it stays while the rule is broken. A rule you break by accident you fix before you answer. A rule you want to break yourself: the judgment lens above',
  '',
  '## Verify',
  '',
  '- Run `npm run verify` once after the change: it reads the changed files, says the tier (T1 one page of a project, T2 a shared part of a project, T3 baseui) and runs what the tier calls for. Each finding names the rule, the place and what to write instead: fix it that way, or keep it with a comment `lint-ok <id>: <why>`. Do not add checks of your own on top',
  '- A look is judged by eye: after a change of a page, look at it at 1440 and 390 px. Act on judgment for a gap, a color or a copy within the tokens; hold to the plan for components, tokens, money and accessibility',
  '- Say the tier in your answer, and what you looked at by eye',
  '',
  '## Scope',
  '',
  '- A request about a project is met at the lowest level that does it: 1. the project; 2. a new optional prop of baseui whose default is the old behavior; 3. a changed default of a shared component, only when the person asks or it is a bug: then say "this changes baseui: …" in the first line and mark the changelog entry as shared',
  '- The decisions of one product belong to its project (`project/<id>/`, its own rules, checks and tests). baseui does not import a project and does not name one outside `project/`',
  ...DECISIONS.map((l) => `- ${l}`),
  '- Changing a rule, a check or a component of the system: read "Changing the system" in `CONSTITUTION.md` first',
  '',
  '## Vocabulary',
  '',
  'A word means this and nothing else; when a request uses a word that could mean two things, or `active`, say in the first line what you took it to mean.',
  '',
  ...VOCABULARY_LINES.map((l) => `- ${l}`),
  '',
];
await writeFile(join(root, 'AGENTS.md'), `${agents.join('\n')}\n`);
await writeFile(join(root, 'CLAUDE.md'), '@AGENTS.md\n');
console.log(`CONSTITUTION.md (${RULES.length} rules), AGENTS.md, CLAUDE.md`);
