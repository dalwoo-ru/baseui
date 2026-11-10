// Documentation of the components: the description and the props table of each page. The usage (do and don't) is in src/usage.js and is read from there (usageOf), so apps do not carry it.
// props: { name: ['type', 'default' | null, 'description', 'group'?] }; a group is a part of the field or of the component (Look, Label, Control, State, Value): the Props table and the Settings of a page show the props in them, in this order

// The part of a component that a prop belongs to, by its name, for the props that do not say it: the same five parts everywhere, so a table of props and a panel of settings read the same way.
const PART = [
  ['Other', /^(className|style|ref|id|as|inputRef|portalContainer|\w+ClassName|\w+Props|initialFocus|finalFocus|aria-\w+|render\w*)$/],
  ['Value', /^(value|defaultValue|on[A-Z]\w*(Change|Committed|Complete)|name|form|type|uncheckedValue)$/],
  ['State', /^(status|caption|disabled|loading|readOnly|required|open|defaultOpen|checked|defaultChecked|pressed|defaultPressed|indeterminate|expanded|defaultExpanded|validate|validationMode|validationDebounceTime|modal|keepMounted|selected|current|page|sort|defaultSort|selectedKeys|defaultSelectedKeys)$/],
  ['Label', /^(label|title|subtitle|description|labelPlacement|headingLevel|titleAs|\w+Label|thumbLabels)$/],
  ['Look', /^(variant|size|textSize|shape|color|motion|glass|floating|width|height|maxWidth|minHeight|padding|radius|elevation|placement|align|verticalAlign|justify|direction|gap|relation|columns|density|dividers|fullWidth|orientation|side|header|grabber|wrap|stack|show[A-Z]\w*|weight|filled|set|sections|matchWidth|ratio|fluid|appearance|presentation|underline)$/],
];
/** A component with this many props or more has them in parts; a smaller one is one short table. */
const PARTS_FROM = 8;
const partOf = (name) => { for (const [part, re] of PART) if (/** @type {RegExp} */ (re).test(name)) return part; return 'Control'; };

const docProps = (props, parts = Object.keys(props).length >= PARTS_FROM || Object.values(props).some((p) => p[3])) => Object.fromEntries(Object.entries(props).map(([name, [type, def, text, group]]) => [name, {
  required: false,
  tsType: { name: type, raw: type },
  ...(def != null && { defaultValue: { value: def, computed: false } }),
  description: text,
  ...((group || parts) && { group: group || partOf(name) }),
}]));

/** Attaches a description and its props to a component. */
export function describe(component, description, props) {
  component.__docgenInfo = { description, props: docProps(props) };
  return component;
}

/** Documents a component of the system that wraps a compiled one: the props of the compiled one, plus (or replaced by) its own. */
export function describeWrapper(component, base, props, description) {
  const doc = base.__docgenInfo || { description: '', props: {} };
  component.__docgenInfo = { ...doc, description: description ?? doc.description, props: { ...doc.props, ...docProps(props) } };
  return component;
}
