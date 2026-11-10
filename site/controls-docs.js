// The Settings of a page (its controls) follow the component: what the component says in describe() is the truth, a story does not repeat it.
//   literalsOf    the literals of a type like `'a' | 'b'`, or null
//   syncControls  the options of a control are the literals of its prop; a prop that is a choice or a switch and has no control gets one
//   documentControls  a control with no row in the Props table gets its row from the control
// tests/controls.test.js holds a story to it: a story that gives options of its own (`own: true`) is the only one that may differ.

/** The literals of a type like `'a' | 'b'` or `1 | 2`, or null when the type is anything else (a string, a node, a list with an ellipsis). */
export function literalsOf(raw) {
  const out = [];
  for (const p of String(raw).split('|').map((x) => x.trim())) {
    const q = p.match(/^'([^']*)'$/);
    if (q) out.push(q[1]);
    else if (/^-?\d+(\.\d+)?$/.test(p)) out.push(Number(p));
    else return null;
  }
  return out.length > 1 ? out : null;
}

// props that are a state the component keeps or is given (a control would fight the component), not a setting
const STATE = new Set(['validationMode', 'open', 'defaultOpen', 'checked', 'defaultChecked', 'pressed', 'defaultPressed', 'expanded', 'titleVisible', 'keepMounted', 'manualSort', 'hasMore', 'floating']);

/** Makes the controls of a page say what the component says: options from the type of the prop, and a control for every choice and switch of the component that has none. `argTypes[name] = false` leaves a prop out. */
export function syncControls(meta) {
  const props = meta?.component?.__docgenInfo?.props;
  if (!props || !meta.argTypes) return meta;
  for (const [name, doc] of Object.entries(props)) {
    const spec = meta.argTypes[name];
    if (spec === false) continue;
    const lits = literalsOf(doc.tsType?.raw ?? doc.tsType?.name);
    if (spec) {
      if (!spec.group && doc.group) spec.group = doc.group;   // a setting is in the part of the component that its prop is in
      // an empty first option means "not set": it stays
      const choice = typeof spec.control === 'string' && /^(select|inline-radio|radio)$/.test(spec.control);
      if ((spec.options || choice) && lits && !spec.own && !spec.mapping) spec.options = [...(spec.options && (spec.options[0] === '' || spec.options[0] == null) ? [spec.options[0]] : []), ...lits];
      continue;
    }
    if (STATE.has(name)) continue;
    if (lits) meta.argTypes[name] = { control: lits.length <= 4 ? 'inline-radio' : 'select', options: lits, auto: true };
    else if ((doc.tsType?.raw ?? doc.tsType?.name) === 'boolean') meta.argTypes[name] = { control: 'boolean', auto: true };
  }
  return meta;
}

// Every Settings control must have a row in the Props table: those without one get it from the control itself.
export function documentControls(meta) {
  const c = meta?.component;
  if (!c?.__docgenInfo) return;
  const props = c.__docgenInfo.props || (c.__docgenInfo.props = {});
  for (const [name, spec] of Object.entries(meta.argTypes || {})) {
    if (!spec.control || props[name] || spec.docs === false) continue;
    const type = typeof spec.control === 'string' ? spec.control : spec.control.type;
    const tsType = spec.options ? spec.options.map((o) => (typeof o === 'number' ? o : `'${o}'`)).join(' | ') : type === 'text' ? 'string' : type === 'range' ? 'number' : type;
    const def = meta.args?.[name];
    props[name] = { required: false, tsType: { name: tsType, raw: tsType }, ...(def !== undefined && typeof def !== 'object' && { defaultValue: { value: typeof def === 'string' ? `'${def}'` : String(def), computed: false } }), description: spec.description || '' };
  }
}
