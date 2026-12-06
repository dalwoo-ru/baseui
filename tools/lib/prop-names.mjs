// The names of the props of the components, read from describe(): one idea has one name and one set of values, and a word the vocabulary retires is not a prop.
// It is what a person would catch by reading all the docs: `text` beside `textSize`, `rounded` beside `shape`, a prop called `active` when the vocabulary says "not used".
// Used by tests/prop-names.test.js (the rule holds) and tools/improve/signals.mjs (the number).

/** The rows of every described prop: [{ component, prop, type }]. `modules` are the module objects of the components. */
export function rowsOf(modules) {
  const rows = [];
  for (const m of modules) {
    for (const [component, c] of Object.entries(m)) {
      const props = c?.__docgenInfo?.props;
      if (!props) continue;
      for (const [prop, d] of Object.entries(props)) rows.push({ component, prop, type: d.tsType?.raw || '' });
    }
  }
  return rows;
}

/** The names that mean something else's name: [name]: the name to take. */
export const ALIASES = {
  fontSize: 'textSize', isDisabled: 'disabled', isLoading: 'loading', isOpen: 'open', isSelected: 'selected', isChecked: 'checked',
  error: 'status="error"` and `caption',
  pill: 'shape="full"', circle: 'shape="full"', rounded: 'shape', kind: 'variant',
};
/** Words the vocabulary retires (src/constitution/vocabulary.js): they are not a name of a prop. */
export const RETIRED = { active: 'say which: `pressed`, `selected`, `current` or `highlighted`', chip: '`token`' };
/** The values a prop of one idea may take, in whole: a component takes some of them, never another. */
export const UNIVERSE = {
  size: ['xsm', 'sm', 'md', 'lg', 'xl', 'custom'],
  shape: ['rounded', 'full', 'square'],
  textSize: ['12', '14', '16', '20'],
};
/** Two names that share values and are two ideas. */
// `color` is the fill of a Progress Bar (the brand, the accent, or the color of a status the progress has); `status` is a state of a component
export const DISTINCT = [['color', 'status'], ['badgeVariant', 'color'], ['size', 'spacing'], ['headingLevel', 'length'], ['headingLevel', 'sections']];

const literals = (type) => {
  const parts = type.split('|').map((x) => x.trim());
  return parts.length && parts.every((x) => /^'[^']*'$|^-?\d+$/.test(x)) ? parts.map((x) => x.replace(/'/g, '')) : null;
};

/** The findings, each `{ kind, where, what }`. */
export function findings(rows) {
  const out = [];
  for (const { component, prop, type } of rows) {
    if (ALIASES[prop] && !(prop === 'rounded' && literals(type))) out.push({ kind: 'alias', where: `${component}.${prop}`, what: `use \`${ALIASES[prop]}\`` });
    if (RETIRED[prop]) out.push({ kind: 'retired', where: `${component}.${prop}`, what: `the vocabulary does not use this word: ${RETIRED[prop]}` });
    // a change callback is `(value, details)`: the details say why and carry the event
    if (/^on[A-Z]\w*Change$/.test(prop) && !/details|event/.test(type)) out.push({ kind: 'callback', where: `${component}.${prop}`, what: 'a change callback takes `(value, details: { reason, event })`' });
    // a type that is not written out (an ellipsis, a bare `function` or `object`) is `any` for the type check
    if (/…|\bfunction\b|^object$|\?[;}]| \?\s*[;}]/.test(type)) out.push({ kind: 'loose', where: `${component}.${prop}`, what: `write the type out: \`${type}\`` });
    const own = UNIVERSE[prop], values = literals(type);
    // the values of a scale stand in its order (sm before md)
    if (own && values && (prop === 'size' || prop === 'textSize')) {
      const order = values.filter((v) => own.includes(v)).map((v) => own.indexOf(v));
      if (order.some((n, i) => i && n < order[i - 1])) out.push({ kind: 'order', where: `${component}.${prop}`, what: `write the values in the order of the scale: ${own.filter((v) => values.includes(v)).join(', ')}` });
    }
    if (own && values) {
      const stray = values.filter((v) => !own.includes(v) && String(Number(v)) !== v);
      if (stray.length || (prop === 'textSize' && values.some((v) => !own.includes(v)))) out.push({ kind: 'values', where: `${component}.${prop}`, what: `${prop} takes ${own.join(' | ')}; found ${stray.length ? stray.join(', ') : values.join(', ')}` });
    }
  }
  // two names with nearly the same values: one idea under two names
  const sets = new Map();
  for (const { prop, type } of rows) {
    const v = literals(type);
    if (v && v.length >= 2) sets.set(prop, new Set([...(sets.get(prop) || []), ...v]));
  }
  const names = [...sets.keys()];
  for (let i = 0; i < names.length; i += 1) for (let j = i + 1; j < names.length; j += 1) {
    const [a, b] = [sets.get(names[i]), sets.get(names[j])];
    const inter = [...a].filter((x) => b.has(x)).length;
    const share = inter / new Set([...a, ...b]).size;
    if (inter >= 2 && share >= 0.5 && !DISTINCT.some(([x, y]) => (x === names[i] && y === names[j]) || (x === names[j] && y === names[i]))) {
      out.push({ kind: 'overlap', where: `${names[i]} / ${names[j]}`, what: `the same values (${[...a].filter((x) => b.has(x)).join(', ')}) under two names: one idea?` });
    }
  }
  return out;
}
