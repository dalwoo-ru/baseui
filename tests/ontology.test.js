// The ontology is what an agent reads first: the four lenses at the top of AGENTS.md, short, and the map of every project at the top of its AGENTS.md.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';
import { LENSES } from '../src/constitution/ontology.js';
import { projects } from '../tools/lib/projects.mjs';

const sections = (md) => md.split('\n## ').map((s, i) => (i ? `## ${s}` : s));

describe('the ontology', () => {
  const agents = readFileSync('AGENTS.md', 'utf8');
  test('comes first in AGENTS.md, right under the title', () => {
    expect(sections(agents)[1].startsWith('## How to think here')).toBe(true);
  });
  test('stays short: a frame for thinking, not a second rulebook', () => {
    expect(sections(agents)[1].trim().split('\n').length).toBeLessThanOrEqual(25);
  });
  test('the whole of AGENTS.md stays small: it is read at every request, so it carries only what no check and no query can tell', () => {
    expect(Buffer.byteLength(agents)).toBeLessThan(9000);
  });
  test('names every lens', () => {
    for (const l of LENSES) expect([l.id, agents.includes(`**${l.name}.**`)]).toEqual([l.id, true]);
  });
});

describe('the map of a project', () => {
  for (const p of projects()) {
    test(`${p.id}: has a map, the map is first in its AGENTS.md, and the files of its flows exist`, () => {
      expect(p.map, `project/${p.id}/project.json has no map`).toBeTruthy();
      for (const key of ['about', 'people', 'lookAt']) expect([key, typeof p.map[key]]).toEqual([key, 'string']);
      expect(p.map.flows.length).toBeGreaterThan(0);
      for (const f of p.map.flows) {
        expect([f.name, !!f.job, f.files.length > 0]).toEqual([f.name, true, true]);
        for (const file of f.files) expect([file, existsSync(join(p.dir, file))]).toEqual([file, true]);
      }
      expect(sections(readFileSync(join(p.dir, 'AGENTS.md'), 'utf8'))[1].startsWith('## The map')).toBe(true);
    });
  }
});

describe('the signals of /improve', () => {
  test('the system: the numbers the skill reads are there', async () => {
    const { execFileSync } = await import('node:child_process');
    const out = JSON.parse(execFileSync('node', ['tools/improve/signals.mjs', 'system'], { encoding: 'utf8' }));
    for (const key of ['components', 'propsMost', 'componentsNoProjectUses', 'rules', 'instructions', 'weight', 'checks', 'projects']) expect([key, key in out]).toEqual([key, true]);
    expect(out.projects.length).toBe(projects().length);
  });
});
