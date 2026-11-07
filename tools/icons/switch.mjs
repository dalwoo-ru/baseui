// Picks the icons of a project in another icon set, by the words of their names: the tool to run when a project changes its icon set.
//
//   node tools/icons/switch.mjs <project> [set ...] [--write]
//
// It finds the icons the project names (a string of its source that is the name of an icon of the Base catalog), looks for the nearest name of each set (src/icon-match.js) and prints
// what it found: the matches, and the names with no near match (the Icon draws the Base icon for them) with the three nearest names, for a look. With `--write` it writes
// project/<id>/icons.map.js, the choice kept as it is today (a library that renames an icon cannot move the project's icons); change a line of it by hand to pin another icon.
// A project registers the file once: `registerIconMap(iconMap)` (baseui exports it).
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { nearest, indexOf, MIN_SCORE } from '../../src/icon-match.js';

const root = new URL('../../', import.meta.url).pathname;
const args = process.argv.slice(2);
const write = args.includes('--write');
const [project, ...rest] = args.filter((a) => !a.startsWith('--'));
if (!project) { console.error('usage: node tools/icons/switch.mjs <project> [set ...] [--write]'); process.exit(1); }
const dir = join(root, 'project', project);
try { statSync(dir); } catch { console.error(`no project ${project}`); process.exit(1); }

const base = readdirSync(join(root, 'lib')).find((f) => /^line-.*\.js$/.test(f));
const baseNames = new Set(Object.entries(await import(pathToFileURL(join(root, 'lib', base)).href)).filter(([, v]) => typeof v === 'function').map(([k]) => k));
const sets = rest.length ? rest : readdirSync(join(root, 'lib/icons')).map((f) => f.slice(0, -3));

// the sources of the project: .jsx, and the .js that has no .jsx beside it (the compiled .js is not read), not the tests
const sources = [];
const walk = (d) => {
  for (const f of readdirSync(d)) {
    const p = join(d, f);
    if (statSync(p).isDirectory()) { if (!['node_modules', 'tests', 'tools'].includes(f)) walk(p); continue; }
    const ext = extname(f);
    if (ext === '.jsx' || (ext === '.js' && !readdirSync(d).includes(`${f}x`) && f !== 'icons.map.js')) sources.push(p);
  }
};
walk(dir);
const used = new Map();
const direct = new Set();
for (const file of sources) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/(['"`])([A-Z][A-Za-z0-9]*)\1/g)) if (baseNames.has(m[2])) (used.get(m[2]) || used.set(m[2], new Set()).get(m[2])).add(file.slice(dir.length + 1));
  for (const m of text.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"][^'"]*(?:lib\/line|lib\/solid|icons\/(?:line|solid))[^'"]*['"]/g)) m[1].split(',').forEach((n) => direct.add(`${n.trim()} (${file.slice(dir.length + 1)})`));
}
const names = [...used.keys()].sort();
console.log(`${project}: ${names.length} icon names in ${sources.length} files`);
if (direct.size) console.log(`  imported straight from the Base catalog (an icon set does not change them): ${[...direct].join(', ')}`);

const map = {};
for (const id of sets) {
  const data = (await import(pathToFileURL(join(root, 'lib/icons', `${id}.js`)).href)).default;
  const list = Object.keys(data.line);
  const index = indexOf(list);
  map[id] = {};
  const weak = [];
  for (const name of names) {
    const [best, ...more] = nearest(name, list, index, 3);
    if (best && best.score >= MIN_SCORE) map[id][name] = best.name;
    else weak.push(`${name}: ${[best, ...more].filter(Boolean).map((c) => `${c.name} ${c.score}`).join(', ') || 'nothing near'}`);
  }
  console.log(`\n${id}: ${Object.keys(map[id]).length} of ${names.length} matched${weak.length ? `, ${weak.length} stay the Base icon:` : ''}`);
  weak.forEach((w) => console.log(`  ${w}`));
}
if (write) {
  const body = `// The icons of this project in the icon sets, picked by the words of their names: node tools/icons/switch.mjs ${project} --write.\n// A line can be changed by hand to pin another icon. Registered once with registerIconMap().\nexport default ${JSON.stringify(map, null, 2)};\n`;
  writeFileSync(join(dir, 'icons.map.js'), body);
  console.log(`\nwrote project/${project}/icons.map.js`);
}
