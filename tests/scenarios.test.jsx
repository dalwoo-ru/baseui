// The states and the scenarios of the pages (src/scenario.js): every state a template declares renders and keeps the rules the audit can see,
// a template that shows data has the states of the data (rule U4), and every scenario is played to its end, in jsdom.
// The same steps are data in the registry, so the frame, a browser and an agent read them too.
import { describe, expect, it, test } from 'vitest';
import { act, render } from '@testing-library/react';
import { TEMPLATES } from '../src/templates/registry.js';
import { TEMPLATE_COMPONENTS } from '../src/templates/index.jsx';
import { DATA_STATES, play, scenarioOf, scenarioProblems, stateProps } from '../src/scenario.js';
import { auditConstitution } from '../src/constitution/audit.js';

const withStates = TEMPLATES.filter((t) => Object.keys(t.states).length || t.scenarios.length || t.data);

describe('the states and scenarios of the templates', () => {
  it('some templates have them, and what they declare is whole', () => {
    expect(withStates.length).toBeGreaterThan(0);
    for (const t of TEMPLATES) expect([t.id, scenarioProblems(t)]).toEqual([t.id, []]);
  });

  const states = withStates.flatMap((t) => scenarioOf(t).states.map((s) => [t.id, s.id]));
  it.each(states)('%s: the state %s is a page of its own, with text and nothing the audit finds', (id, state) => {
    const Template = TEMPLATE_COMPONENTS[id];
    const filled = render(<Template />).container.innerHTML;
    document.body.innerHTML = '';
    const { container } = render(<Template {...stateProps(TEMPLATES.find((t) => t.id === id), state)} />);
    expect(container.innerHTML).not.toBe(filled);
    if (state !== 'loading') expect(container.textContent.trim().length).toBeGreaterThan(20);
    expect(auditConstitution(container).filter((v) => ['C6', 'A5', 'U1'].includes(v.id))).toEqual([]);
  });

  const scenarios = withStates.flatMap((t) => scenarioOf(t).scenarios.map((s) => [t.id, s.id, s]));
  it.each(scenarios)('%s: the scenario %s is played to its end', async (id, _name, scenario) => {
    const Template = TEMPLATE_COMPONENTS[id];
    render(<Template {...stateProps(TEMPLATES.find((t) => t.id === id), scenario.state)} />);
    expect(await play(scenario.steps, { act })).toEqual({ ok: true, steps: scenario.steps.length });
  });
});

describe('the contract', () => {
  test('a page that shows data has the states of the data', () => {
    expect(scenarioProblems({ data: true, states: { loading: {} } })).toEqual(DATA_STATES.slice(1).map((s) => `shows data and has no state \`${s}\` (U4)`));
  });
  test('a scenario starts from a state the page has, is made of known steps and ends with what a person sees', () => {
    const problems = scenarioProblems({ scenarios: [{ id: 'a', title: 'A', state: 'gone', steps: [{ press: 'x' }, { click: 'Save' }] }] });
    expect(problems.length).toBe(4);
    expect(scenarioProblems({ scenarios: [{ id: 'a', title: 'A', budget: 1, steps: [{ click: 'Next' }, { click: 'Save' }, { see: 'Saved' }] }] })).toEqual(['the scenario `a` takes 2 actions and its budget is 1: take a step out or raise the budget in the open (U3)']);
  });
  test('a step that does not work says which and why, in words', async () => {
    render(<div><button type="button" disabled>Save</button><button type="button" aria-label="Close" /></div>);
    expect(await play([{ click: 'Close' }, { click: 'Save' }], { act, timeout: 60 })).toMatchObject({ ok: false, index: 1, reason: '"Save" is disabled' });
    expect(await play([{ click: 'Delete' }], { act, timeout: 60 })).toMatchObject({ ok: false, index: 0, reason: 'nothing to press is named "Delete"' });
    expect(await play([{ type: 'x', into: 'Email' }], { act, timeout: 60 })).toMatchObject({ ok: false, reason: 'no field is named "Email"' });
  });
});
