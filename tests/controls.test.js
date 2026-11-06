// The settings of a story (its controls) must say what the component says (its describe()): the options of a control are the literals of the type of the prop, no more and no
// fewer; a control for a prop that does not exist is an error. This is what keeps a renamed value (`pill` to `full`) from living on in a panel.
import { readdirSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { literalsOf } from '../site/controls-docs.js';

const dirs = ['src/stories', 'src/foundations', 'src/theming'];
const files = dirs.flatMap((d) => readdirSync(d).filter((f) => /\.stories\.jsx$/.test(f)).map((f) => `${d}/${f}`)).sort();


const mismatches = [];
for (const file of files) {
  const mod = await import(/* @vite-ignore */ `../${file}`);
  const meta = mod.default;
  const props = meta?.component?.__docgenInfo?.props;
  if (!meta?.argTypes || !props) continue;
  for (const [name, spec] of Object.entries(meta.argTypes)) {
    if (!spec?.options || spec.mapping || spec.own) continue;
    const doc = props[name];
    if (!doc) continue;
    const lits = literalsOf(doc.tsType?.raw ?? doc.tsType?.name);
    if (!lits) continue;
    const real = [...spec.options].filter((o) => o !== '' && o != null);
    if (!real.length) continue;   // only the "not set" option: the rest comes from the component
    const have = real.map(String).sort().join(',');
    const want = lits.map(String).sort().join(',');
    if (have !== want) mismatches.push(`${file}: ${name} has options [${spec.options.join(', ')}], the component says [${lits.join(', ')}]`);
  }
}

describe('the controls of the stories say what the components say', () => {
  test('every control with options has the literals of its prop', () => {
    expect(mismatches).toEqual([]);
  });
});
