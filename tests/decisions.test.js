// The decisions of the person (tools/lib/decisions.mjs): a class climbs by how often the agent chose the same, what cannot be taken back is always asked,
// and the log in the repository is whole. Who holds a rule is read from the code (tools/lib/rule-holders.mjs), and the label of a rule does not lie about it.
import { describe, expect, test } from 'vitest';
import { lessons, readLog, recordProblems } from '../tools/lib/decisions.mjs';
import { holders, unheld } from '../tools/lib/rule-holders.mjs';
import { PRINCIPLES, RULES, RULES_BY_ID } from '../src/constitution/rules.js';

describe('the lessons', () => {
  test('a lesson has its reason, and a class that exists', () => {
    expect(recordProblems({ date: 'd', class: 'look', question: 'q', agent: 'a', person: 'p' })).toEqual(['no why']);
    expect(recordProblems({ date: 'd', class: 'taste', question: 'q', agent: 'a', person: 'p', why: 'w' })[0]).toMatch(/is not one of/);
  });
  test('the log of the repository is whole, and is read newest first, by class', () => {
    const log = readLog();
    for (const [i, r] of log.entries()) expect([i + 1, recordProblems(r)]).toEqual([i + 1, []]);
    expect(lessons(log, 'next-step').every((r) => r.class === 'next-step')).toBe(true);
    expect(lessons(log)[0]).toEqual(log[log.length - 1]);
  });
});

describe('who holds a rule', () => {
  const held = holders();
  test('a rule the audit reports is not labelled as read by a person, and the other way round', () => {
    for (const r of RULES) {
      if (r.check === 'auto' || r.check === 'partial') expect([r.id, held[r.id].audit]).toEqual([r.id, true]);
      if (r.check === 'review') expect([r.id, held[r.id].audit]).toEqual([r.id, false]);
    }
  });
  test('a rule that was read by eye alone says how it is tested', () => {
    for (const id of ['A8', 'D2', 'U3', 'U8', 'H1', 'H4', 'D7', 'D8', 'D4', 'M3']) expect([id, typeof RULES.find((r) => r.id === id).verify]).toEqual([id, 'string']);
  });
  test('the rules a reader alone holds only get fewer', () => {
    // When one of them gets a check, take it out of this list. A new rule comes with its check, or is added here with a reason in the changelog.
    expect(unheld()).toEqual(['A2', 'U6', 'D10']);
  });
});

describe('the single assertions of a rule', () => {
  test('a rule that asks for several things says each alone, with an id, and its Do is those assertions', () => {
    const split = RULES.filter((r) => r.asserts);
    expect(split.map((r) => r.id)).toEqual(expect.arrayContaining(['U5', 'U9', 'H3', 'H7', 'D15', 'M3', 'U8', 'D8', 'U16', 'M2', 'D2', 'D4', 'D1']));
    for (const r of split) {
      expect(r.asserts.map((a) => a.id)).toEqual(r.asserts.map((_, i) => `${r.id}.${i + 1}`));
      expect(r.do).toBe(r.asserts.map((a) => a.text).join('. '));
      for (const a of r.asserts) expect([a.id, / and (do not|never) /.test(a.text)]).toEqual([a.id, false]);
    }
  });
  test('an assertion that a check holds is held by a check that exists', () => {
    const held = holders();
    for (const r of RULES.filter((x) => x.asserts)) {
      for (const a of r.asserts.filter((x) => x.held === 'audit')) expect([a.id, held[r.id].audit]).toEqual([a.id, true]);
      for (const a of r.asserts.filter((x) => x.held === 'tool')) expect([a.id, held[r.id].tools.length > 0]).toEqual([a.id, true]);
    }
    expect(held.M3.parts.filter((p) => p.heldBy.length).map((p) => p.id)).toEqual(['M3.1', 'M3.4', 'M3.7']);
  });
});

describe('the principles', () => {
  test('a principle is kept through rules that exist, and is not itself a rule', () => {
    expect(PRINCIPLES.length).toBeGreaterThan(0);
    for (const p of PRINCIPLES) {
      expect(RULES_BY_ID[p.id]).toBeUndefined();
      for (const id of p.through) expect([p.id, id, !!RULES_BY_ID[id]]).toEqual([p.id, id, true]);
    }
  });
});
