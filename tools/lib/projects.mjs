// The projects built on baseui (project/<id>/): what the tools of baseui know about them. A project describes itself in project/<id>/project.json; baseui reads these files and
// never names a project. A project may import baseui; baseui does not import a project (tests/boundary.test.js holds it).
//
//   id, name, description   what the list of projects shows
//   entries                 { showcase, example }: pages of the project, relative to its folder
//   importmapPages          the pages that get the import map of the vendored libraries (tools/build/vendor.mjs)
//   constitution            a script that writes the constitution of the project (run by `npm run constitution`)
//   tiers                   globs of the project, by what a change of them is: text, test, check, shared (a part many pages use), page (one page)
//   checks                  browser checks: { name, script, cost, touches }, paths relative to the project; a glob that starts with "~/" is relative to the root of the repository
//   fixtures                pages the checks of baseui sweep: { sizes: [...], breadcrumbs: [...] }, relative to the project
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DIR = 'project';

/** The projects, in the order of their folders. */
export function projects() {
  const base = join(root, DIR);
  if (!existsSync(base)) return [];
  return readdirSync(base, { withFileTypes: true })
    .filter((e) => e.isDirectory() && existsSync(join(base, e.name, 'project.json')))
    .map((e) => ({ dir: `${DIR}/${e.name}`, ...JSON.parse(readFileSync(join(base, e.name, 'project.json'), 'utf8')) }));
}

const within = (p, glob) => (glob.startsWith('~/') ? glob.slice(2) : `${p.dir}/${glob}`);

/** The browser checks of every project, with their names and paths made whole: `<id>-<name>`, `project/<id>/<script>`. */
export const projectChecks = () => projects().flatMap((p) => (p.checks || []).map((c) => ({ ...c, name: `${p.id}-${c.name}`, script: `${p.dir}/${c.script}`, touches: c.touches.map((g) => within(p, g)) })));

/** The pages of one kind of fixture, as paths from the root of the repository (a sweep opens them). */
export const projectFixtures = (kind) => projects().flatMap((p) => ((p.fixtures || {})[kind] || []).map((f) => `${p.dir}/${f}`));

/** The kinds of file of the projects for the plan: [kind, globs from the root of the repository]. */
export const projectKinds = () => projects().flatMap((p) => Object.entries(p.tiers || {}).map(([kind, globs]) => [kind, globs.map((g) => within(p, g))]));
