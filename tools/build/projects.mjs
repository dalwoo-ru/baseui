#!/usr/bin/env node
// What baseui builds for the projects in project/<id>/ (see tools/lib/projects.mjs): the list of them for the page project/index.html, and the constitution of each project that has one.
//
//   node tools/build/projects.mjs
import { writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { projects, root } from '../lib/projects.mjs';

const list = projects();
await writeFile(join(root, 'project', 'index.json'), `${JSON.stringify(list.map(({ id, name, description, entries }) => ({ id, name, description, entries })), null, 2)}\n`);
for (const p of list) {
  if (!p.constitution) continue;
  const r = spawnSync('node', [join(root, p.dir, p.constitution)], { stdio: 'inherit' });
  if (r.status) process.exit(r.status);
}
console.log(`project/index.json: ${list.length} project${list.length === 1 ? '' : 's'}`);
