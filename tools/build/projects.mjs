#!/usr/bin/env node
// What baseui builds for the projects in project/<id>/ (see tools/lib/projects.mjs): the list of them for the page project/index.html, and the constitution of each project that has one.
//
//   node tools/build/projects.mjs
import { writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { projects, root } from '../lib/projects.mjs';
import { projectMapLines } from '../../src/constitution/ontology.js';

const list = projects();
await writeFile(join(root, 'project', 'index.json'), `${JSON.stringify(list.map(({ id, name, description, entries }) => ({ id, name, description, entries })), null, 2)}\n`);
for (const p of list) {
  // a project without a generator of its own gets an AGENTS.md of its map: what an agent reads first about it
  if (!p.constitution && p.map) {
    const lines = [`# Instructions for ${p.name}`, '', ...projectMapLines(p), '## Working in the project', '', `- Read the root \`AGENTS.md\` first: the lenses, the defaults and the checks. This project has no rules of its own yet; its tests are in \`project/${p.id}/tests\` and its checks in \`project/${p.id}/tools/check\``, `- Generated from \`project/${p.id}/project.json\` by \`tools/build/projects.mjs\`: change the map there`];
    await writeFile(join(root, p.dir, 'AGENTS.md'), `${lines.join('\n')}\n`);
    await writeFile(join(root, p.dir, 'CLAUDE.md'), '@AGENTS.md\n');
  }
  if (!p.constitution) continue;
  const r = spawnSync('node', [join(root, p.dir, p.constitution)], { stdio: 'inherit' });
  if (r.status) process.exit(r.status);
}
console.log(`project/index.json: ${list.length} project${list.length === 1 ? '' : 's'}`);
