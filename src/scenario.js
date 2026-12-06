// The states and the scenarios of a page: what a page can look like and what a person can do on it, as data beside the page.
//
//   states     { id: props }: a state is the page with other props (`empty: { people: [] }`), like the args of a story. It is opened from outside the page
//              (the frame of a template takes `?state=<id>`, a test renders it), so the page itself has no switch of states (the default "Product screens").
//              `loading`, `empty` and `error` are the states of the data (rule U4): a page that shows data (`data: true`) has all three.
//   scenarios  [{ id, title, state?, steps }]: a job a person does on the page, from a state to a result that can be seen. The steps are data, not code,
//              so one scenario is played in a test (jsdom), in a browser and read by a person or an agent as the description of what the page must do.
//              `budget` is how many things a person may have to do in it (the steps that type or press), rule U3: a step that is added later has to
//              raise the number, in the open, and a scenario that needs fewer lowers it.
//
// A step is one of: { type: 'text', into: 'the label of a field' } · { click: 'the name of a button, a link, a tab or an option' } ·
// { see: 'a text that is on the page now' } · { gone: 'a text that is not on the page any more' }
// The words are the ones a person reads on the page, never a selector: a scenario that cannot find its button by name has found a button with no name.
// No dependency: play() uses the DOM only.

/** The states of the data a page that shows data has (rule U4); the filled one is the page with no state. */
export const DATA_STATES = ['loading', 'empty', 'error'];
export const STEP_KINDS = ['type', 'click', 'see', 'gone'];

/** The states and scenarios of a page, made whole: `{ data, states: [{ id, props }], scenarios: [{ id, title, state, steps }] }`. */
export function scenarioOf(meta = {}) {
  return {
    data: !!meta.data,
    states: Object.entries(meta.states || {}).map(([id, props]) => ({ id, props })),
    scenarios: (meta.scenarios || []).map((s) => ({ state: null, ...s })),
  };
}

/** How many things a person does in the steps: the ones that type or press; what the person only sees is not an action. */
export const actionsOf = (steps = []) => steps.filter((s) => 'type' in s || 'click' in s).length;

/** The props of a state of a page; no state, or one the page does not have, is the page as it is. */
export const stateProps = (meta, id) => (meta?.states && id && meta.states[id]) || {};

/** What is wrong with the states and scenarios of a page, as texts; nothing when they are right. Held by a test, so a page cannot name a state it has not got. */
export function scenarioProblems(meta = {}) {
  const out = [];
  const { data, states, scenarios } = scenarioOf(meta);
  const ids = states.map((s) => s.id);
  if (data) for (const s of DATA_STATES) if (!ids.includes(s)) out.push(`shows data and has no state \`${s}\` (U4)`);
  const seen = new Set();
  for (const s of scenarios) {
    if (!s.id || !s.title) out.push('a scenario has no id or no title');
    if (seen.has(s.id)) out.push(`two scenarios are \`${s.id}\``);
    seen.add(s.id);
    if (s.state && !ids.includes(s.state)) out.push(`the scenario \`${s.id}\` starts from the state \`${s.state}\`, which the page has not got`);
    if (!s.steps?.length) out.push(`the scenario \`${s.id}\` has no steps`);
    for (const step of s.steps || []) if (STEP_KINDS.filter((k) => k in step).length !== 1) out.push(`the scenario \`${s.id}\` has a step that is not one of ${STEP_KINDS.join(', ')}: ${JSON.stringify(step)}`);
    const acts = actionsOf(s.steps);
    if (!Number.isInteger(s.budget)) out.push(`the scenario \`${s.id}\` does not say how many actions it may take: \`budget: ${acts}\` is what it takes now (U3)`);
    else if (acts > s.budget) out.push(`the scenario \`${s.id}\` takes ${acts} actions and its budget is ${s.budget}: take a step out or raise the budget in the open (U3)`);
    const last = s.steps?.[s.steps.length - 1];
    if (last && !('see' in last) && !('gone' in last)) out.push(`the scenario \`${s.id}\` does not end with what a person sees (\`see\` or \`gone\`)`);
  }
  return out;
}

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const same = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase();
const has = (a, b) => clean(a).toLowerCase().includes(clean(b).toLowerCase());
const textOf = (el) => clean(el.innerText ?? el.textContent);

/** The name of a control, as a person or a screen reader has it: its aria-label, the element that labels it, its label, its placeholder, its text. */
function nameOf(el) {
  const doc = el.ownerDocument;
  if (el.getAttribute('aria-label')) return clean(el.getAttribute('aria-label'));
  const by = el.getAttribute('aria-labelledby');
  if (by) return clean(by.split(/\s+/).map((id) => doc.getElementById(id)?.textContent || '').join(' '));
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) {
    const label = (el.id && doc.querySelector(`label[for="${el.id}"]`)) || el.closest('label');
    if (label) return clean(label.textContent);
    return clean(el.getAttribute('placeholder') || el.getAttribute('title') || '');
  }
  return clean(el.textContent || el.getAttribute('title') || '');
}

const CLICKABLE = 'button, a[href], summary, [role="button"], [role="link"], [role="tab"], [role="option"], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="checkbox"], [role="radio"], [role="switch"], [role="combobox"], input[type="checkbox"], input[type="radio"], input[type="submit"]';
const FIELD = 'input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea';
const byName = (root, selector, name) => {
  const all = [...root.querySelectorAll(selector)].filter((el) => !el.closest('[hidden], [aria-hidden="true"], [inert]'));
  return all.find((el) => same(nameOf(el), name)) || all.find((el) => has(nameOf(el), name)) || null;
};
const off = (el) => el.disabled || el.getAttribute('aria-disabled') === 'true';

const DO = {
  click(root, step) {
    const el = byName(root, CLICKABLE, step.click);
    if (!el) return `nothing to press is named "${step.click}"`;
    if (off(el)) return `"${step.click}" is disabled`;
    const view = el.ownerDocument.defaultView;
    for (const type of ['pointerdown', 'mousedown', 'pointerup', 'mouseup']) el.dispatchEvent(new view.MouseEvent(type, { bubbles: true, cancelable: true, button: 0 }));
    el.click();
    return null;
  },
  type(root, step) {
    const el = byName(root, FIELD, step.into);
    if (!el) return `no field is named "${step.into}"`;
    if (off(el) || el.readOnly) return `the field "${step.into}" cannot be changed`;
    const view = el.ownerDocument.defaultView;
    el.focus();
    // the setter of the element itself, so a field that React controls hears the change
    Object.getOwnPropertyDescriptor(el.tagName === 'TEXTAREA' ? view.HTMLTextAreaElement.prototype : view.HTMLInputElement.prototype, 'value').set.call(el, step.type);
    el.dispatchEvent(new view.Event('input', { bubbles: true }));
    el.dispatchEvent(new view.Event('change', { bubbles: true }));
    return null;
  },
  see: (root, step) => (has(textOf(root), step.see) ? null : `"${step.see}" is not on the page`),
  gone: (root, step) => (has(textOf(root), step.gone) ? `"${step.gone}" is still on the page` : null),
};

/**
 * Plays the steps of a scenario on a page. Every step is tried until it works or the time is out (a list that filters, a dialog that opens),
 * so a scenario has no waits of its own.
 *   root     where the page is; the body by default, so a dialog or a list in a portal is found
 *   timeout  how long a step may take, ms
 *   act      a wrapper for what changes the page (`act` of React in a test), `(fn) => fn()` by default
 * Answers `{ ok: true, steps }` or `{ ok: false, index, step, reason }`: the first step that did not work and why, in words.
 */
export async function play(steps, { root = document.body, timeout = 1000, act = (fn) => fn() } = {}) {
  const sleep = (ms) => new Promise((r) => { setTimeout(r, ms); });
  for (const [index, step] of steps.entries()) {
    const kind = STEP_KINDS.find((k) => k in step);
    if (!kind) return { ok: false, index, step, reason: `a step is one of ${STEP_KINDS.join(', ')}` };
    const until = Date.now() + timeout;
    let reason;
    for (;;) {
      await act(async () => { reason = DO[kind](root, step); });
      if (!reason || Date.now() > until) break;
      await act(async () => { await sleep(20); });
    }
    if (reason) return { ok: false, index, step, reason };
  }
  return { ok: true, steps: steps.length };
}
