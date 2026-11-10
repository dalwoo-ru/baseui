// Documentation of the components: the description and the props table of each page. The usage (do and don't) is in src/usage.js and is read from there (usageOf), so apps do not carry it.
// props: { name: ['type', 'default' | null, 'description', 'group'?] }; a group is a part of the field or of the component (Look, Label, Control, State, Value): the Props table and the Settings of a page show the props in them, in this order

const docProps = (props) => Object.fromEntries(Object.entries(props).map(([name, [type, def, text, group]]) => [name, {
  required: false,
  tsType: { name: type, raw: type },
  ...(def != null && { defaultValue: { value: def, computed: false } }),
  description: text,
  ...(group && { group }),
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
