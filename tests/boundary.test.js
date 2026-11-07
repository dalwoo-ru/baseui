// The boundary between baseui and the projects built on it (project/<id>/): baseui knows nothing of them. A project extends baseui; the dependency goes one way, and no project is
// named outside its own folder. What belongs to a project (its rules, its audits, its documents) is tested in its own directory; what must hold for baseui itself is tested here.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { describe, expect, test } from 'vitest';
import { RULES, RULES_BY_ID } from '../src/constitution/rules.js';
import { ConstitutionBanner } from '../src/components/ConstitutionBanner.jsx';
import { createElement } from 'react';
import { render } from '@testing-library/react';
import { spacingBalance } from '../tools/audits/spacing-balance.js';
import { projects } from '../tools/lib/projects.mjs';

const root = process.cwd();
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const all = projects();

describe('baseui does not know its projects', () => {
  test('its rule set has only shared ids, and the ids that moved to a project are retired', () => {
    expect(RULES.filter((r) => !/^[A-Z]\d+$/.test(r.id))).toEqual([]);
    for (const id of ['U12', 'U13', 'U14']) expect(RULES_BY_ID[id], id).toBeUndefined();
  });

  test('its banner does not silently accept an id of a project', () => {
    expect(() => render(createElement(ConstitutionBanner, { violations: ['XX3'] }))).toThrow(/Unknown/);
  });

  test('the entry point and the spacing audit do not depend on a project, even transitively', () => {
    const seen = new Set();
    const walk = (path) => {
      const full = resolve(root, path);
      if (seen.has(full)) return;
      seen.add(full);
      expect(full.startsWith(`${resolve(root, 'project')}/`), full).toBe(false);
      const source = readFileSync(full, 'utf8').replace(/^\s*\/\/.*$/gm, '');
      for (const [, spec] of source.matchAll(/(?:from\s*|import\s*\(?\s*)['"](\.[^'"]+)['"]/g)) {
        const target = resolve(dirname(full), spec);
        walk(existsSync(`${target}x`) ? `${target}x` : target);
      }
    };
    walk('src/index.jsx');
    walk('tools/audits/spacing-balance.js');
  });

  test('no file outside project/ names a project', () => {
    const names = all.flatMap((p) => [p.id, p.name]).map((n) => n.toLowerCase());
    expect(names.length).toBeGreaterThan(0);
    const files = execSync('git ls-files', { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26 }).split('\n').filter((f) => f && !f.startsWith('project/') && /\.(js|jsx|mjs|css|html|md|json|txt)$/.test(f) && existsSync(resolve(root, f)));
    // a name as a word: a project name inside another word (an icon called RedoDot, say) is not the project
    const words = names.map((n) => new RegExp(`(^|[^a-z0-9])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`));
    const found = files.filter((f) => { const text = read(f).toLowerCase(); return words.some((w) => w.test(text)); });
    expect(found).toEqual([]);
  });

  test('the generated documents and the registry do not ship a rule of a project', async () => {
    for (const p of all) {
      const ids = existsSync(resolve(root, p.dir, 'constitution/rules.js')) ? (await import(/* @vite-ignore */ `../${p.dir}/constitution/rules.js`)).RULES.map((r) => r.id) : [];
      for (const path of ['CONSTITUTION.md', 'AGENTS.md', 'docs/foundations/constitution.md', 'r/baseui-core.json', 'r/baseui-constitution.json']) {
        for (const id of ids) expect([path, id, new RegExp(`\\b${id}\\b`).test(read(path))]).toEqual([path, id, false]);
      }
    }
    for (const f of JSON.parse(read('r/baseui-core.json')).files) expect(f.path.startsWith('project/'), f.path).toBe(false);
  });

  test('the shared audit does not look for a rule of a project', () => {
    expect(read('tools/audits/spacing-balance.js')).not.toMatch(/\bOG\d+\b|product-listing/);
    expect(spacingBalance(document.body)).toEqual([]);
  });

  test('a consumer opts into a project through its own entry, and the package does not ship its whole directory', () => {
    const pkg = JSON.parse(read('package.json'));
    expect(pkg.exports['.'].default).toBe('./src/index.js');
    expect(pkg.exports['./project/*'].default).toBe('./project/*/index.js');
    expect(pkg.files).not.toContain('project');
  });
});
