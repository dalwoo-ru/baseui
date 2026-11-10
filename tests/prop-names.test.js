// One idea, one name: the props of the components are read from describe() and held to the names and the values of the system (tools/lib/prop-names.mjs).
import { describe, expect, test } from 'vitest';
import { rowsOf, findings } from '../tools/lib/prop-names.mjs';

const modules = Object.values(import.meta.glob('../src/components/*.jsx', { eager: true }));

describe('the names of the props', () => {
  test('the components are read', () => {
    expect(rowsOf(modules).length).toBeGreaterThan(400);
  });
  test('no prop has a name that is another name, a retired word or an overlapping idea', () => {
    expect(findings(rowsOf(modules))).toEqual([]);
  });
  test('the check finds what it is for', () => {
    const rows = [
      { component: 'A', prop: 'text', type: "'14' | '16'" },
      { component: 'B', prop: 'textSize', type: '12 | 14 | 16 | 20' },
      { component: 'C', prop: 'isDisabled', type: 'boolean' },
      { component: 'D', prop: 'active', type: 'boolean' },
      { component: 'E', prop: 'size', type: "'sm' | 'huge'" },
      { component: 'F', prop: 'error', type: 'ReactNode' },
      { component: 'G', prop: 'onValueChange', type: '(value: string) => void' },
      { component: 'H', prop: 'size', type: "'md' | 'sm'" },
      { component: 'I', prop: 'filter', type: 'function' },
    ];
    const kinds = findings(rows).map((f) => `${f.kind} ${f.where}`);
    expect(kinds).toEqual(expect.arrayContaining(['alias C.isDisabled', 'retired D.active', 'values E.size', 'overlap text / textSize', 'alias F.error', 'callback G.onValueChange', 'order H.size', 'loose I.filter']));
  });
});
