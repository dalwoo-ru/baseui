// The browser checks of the repository, in one list: what each one is, what it costs and which files make it worth running. tools/check/all.mjs runs them, tools/check/plan.mjs picks the ones a change calls for,
// and tests/constitution.test.jsx keeps the list in step with the rules (a rule names the script that checks it, and the script is here).
//
//   name     what `node tools/check/all.mjs <name>` takes
//   script   the file
//   cost     about how long it takes alone, in seconds (measured; several run at the same time, so a run of all of them is about two minutes)
//   touches  the files whose change can break it: globs, `*` is one level, `**` any depth
import { projectChecks } from '../lib/projects.mjs';

export const CHECKS = [
  { name: 'radii', script: 'tools/check/radii.mjs', cost: 13, touches: ['tokens.css', 'src/components.css', 'src/components/**', 'site/**'] },
  { name: 'sizes', script: 'tools/check/sizes.mjs', cost: 3, touches: ['tokens.css', 'src/components.css', 'src/components/**'] },
  { name: 'fixtures', script: 'tools/check/fixtures.mjs', cost: 2, touches: ['src/constitution/**', 'tools/check/fixtures.*'] },
  { name: 'constitution', script: 'tools/check/constitution.mjs', cost: 20, touches: ['src/constitution/**', 'tokens.css', 'src/components.css', 'src/components/**'] },
  { name: 'spacing', script: 'tools/check/spacing.mjs', cost: 24, touches: ['tools/audits/spacing-balance.js', 'src/components.css', 'src/templates/**', 'src/components/Stack*', 'src/components/Layout.jsx'] },
  { name: 'breadcrumbs', script: 'tools/check/breadcrumbs.mjs', cost: 7, touches: ['src/components/Breadcrumbs.jsx', 'src/components.css'] },
  // the checks of the projects (project/<id>/project.json), named <id>-<name>
  ...projectChecks(),
];

/** A glob of the list above as a regular expression: `**` goes through folders, `*` stays in one level. */
export const globToRegExp = (glob) => new RegExp(`^${glob.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '\u0000').replace(/\*/g, '[^/]*').replace(/\u0000/g, '.*')}$`);
export const touchesFile = (check, file) => check.touches.some((g) => globToRegExp(g).test(file));
