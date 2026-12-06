// The test of the pages of a product: `testPages(name, PAGES, COMPONENTS)` in project/<id>/tests/pages.test.jsx. PAGES is the data of the pages
// (id, data, states, scenarios: src/scenario.js), COMPONENTS the component of each id. What a page declares is whole (a page that shows data has
// loading, empty and error; a scenario has a budget and ends with what a person sees), every state renders as a page of its own and keeps the rules
// the audit can see without a browser, and every scenario is played to its end.
import { describe, expect, it } from 'vitest';
import { act, render } from '@testing-library/react';
import { play, scenarioOf, scenarioProblems, stateProps } from '../../src/scenario.js';
import { auditConstitution } from '../../src/constitution/audit.js';

/** The rules the audit can judge in jsdom (no layout, no styles). */
const SEEN = ['A4', 'A6', 'A7', 'A8', 'A9', 'A10', 'A11', 'C1', 'C2', 'C3', 'C5', 'C6', 'D6', 'D8', 'D9', 'U1', 'U5', 'U7', 'U9', 'U10'];

export function testPages(name, PAGES, COMPONENTS, { wrap = (node) => node } = {}) {
  describe(`the pages of ${name}`, () => {
    it('every page has a component, and what it declares is whole', () => {
      expect(PAGES.length).toBeGreaterThan(0);
      for (const p of PAGES) expect([p.id, typeof COMPONENTS[p.id], scenarioProblems(p)]).toEqual([p.id, 'function', []]);
    });
    const audited = (container) => auditConstitution(container).filter((v) => SEEN.includes(v.id)).map((v) => `${v.id} ${v.note}`);
    it.each(PAGES.map((p) => [p.id]))('%s: the page renders and keeps the rules', (id) => {
      const Page = COMPONENTS[id];
      const { container } = render(wrap(<Page />));
      expect(container.textContent.trim().length).toBeGreaterThan(10);
      expect(audited(container)).toEqual([]);
    });
    const states = PAGES.flatMap((p) => scenarioOf(p).states.map((s) => [p.id, s.id]));
    if (states.length) it.each(states)('%s: the state %s is a page of its own and keeps the rules', (id, state) => {
      const Page = COMPONENTS[id];
      const filled = render(wrap(<Page />)).container.innerHTML;
      document.body.innerHTML = '';
      const { container } = render(wrap(<Page {...stateProps(PAGES.find((p) => p.id === id), state)} />));
      expect(container.innerHTML).not.toBe(filled);
      if (state !== 'loading') expect(container.textContent.trim().length).toBeGreaterThan(10);
      expect(audited(container)).toEqual([]);
    });
    const scenarios = PAGES.flatMap((p) => scenarioOf(p).scenarios.map((s) => [p.id, s.id, s]));
    if (scenarios.length) it.each(scenarios)('%s: the scenario %s is played to its end', async (id, _name, scenario) => {
      const Page = COMPONENTS[id];
      render(wrap(<Page {...stateProps(PAGES.find((p) => p.id === id), scenario.state)} />));
      expect(await play(scenario.steps, { act })).toEqual({ ok: true, steps: scenario.steps.length });
    });
  });
}
