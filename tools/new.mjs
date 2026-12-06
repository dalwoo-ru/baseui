#!/usr/bin/env node
// A new project on baseui, started by the system and not by copying a neighbour (tools/lib/scaffold.mjs says what it gives).
// The map of the product is asked for first: what it is, who it is for, and the first job a person does in it.
//
//   npm run new -- <id> --name "Name" --about "what the product is" --people "who uses it and what they fear" --job "the first job a person does in it"
//                  [--flow "the name of that flow"] [--look-at "whom to compare with"] [--lang ru] [--dense] [--prefix xx]
//
// Then: npm run build:js && npm run constitution (its AGENTS.md), npx vitest run project/<id>, and open project/<id>/example/.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { projects, root } from './lib/projects.mjs';
import { optionProblems, scaffold } from './lib/scaffold.mjs';

const argv = process.argv.slice(2);
const option = (name) => { const i = argv.indexOf(name); if (i < 0) return undefined; return argv.splice(i, 2)[1]; };
const flag = (name) => { const i = argv.indexOf(name); if (i < 0) return false; argv.splice(i, 1); return true; };
const o = { name: option('--name'), about: option('--about'), people: option('--people'), job: option('--job'), flow: option('--flow'), lookAt: option('--look-at'), lang: option('--lang'), prefix: option('--prefix'), dense: flag('--dense'), id: argv[0] };
for (const k of Object.keys(o)) if (o[k] === undefined) delete o[k];

const problems = optionProblems(o, [...projects().map((p) => p.id), ...(o.id && existsSync(join(root, 'project', o.id)) ? [o.id] : [])]);
if (problems.length) {
  console.error(`Not written: ${problems.join('; ')}\n\nnpm run new -- <id> --name "Name" --about "what the product is" --people "who uses it and what they fear" --job "the first job a person does in it" [--flow "…"] [--look-at "…"] [--lang ru] [--dense] [--prefix xx]`);
  process.exit(1);
}
// the import map of the vendored libraries, as a page two folders deep has it
const frame = readFileSync(join(root, 'templates/frame/index.html'), 'utf8');
const importmap = (frame.match(/<!-- importmap:start[\s\S]*?<!-- importmap:end -->/) || [''])[0];
const files = scaffold({ ...o, importmap });
for (const [path, text] of Object.entries(files)) {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), text);
}
console.log([
  `project/${o.id}/: ${Object.keys(files).length} files`,
  '',
  'Next',
  '  npm run build:js && npm run constitution     the compiled pages, and its AGENTS.md from the map',
  `  npx vitest run project/${o.id}                the core, every state and every scenario of its pages`,
  `  open project/${o.id}/example/                 a state: example/#/?state=empty`,
  '',
  `Write the logic in example/core.js with its test first, then the page; declare the states and the scenarios of every page in example/pages.js.`,
  `Ask the system before a component: npm run find -- "<the task>"`,
].join('\n'));
