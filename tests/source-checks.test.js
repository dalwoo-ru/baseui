// The checks that read the source of a page (no browser): the lint (tools/lib/source-lint.mjs) and the type check against the contract of the components (tools/lib/typecheck.mjs).
// A bad page must be caught with the place and the replacement, and a good one must pass: the checks are what lets an agent that has no one to calibrate it write a page that holds.
import { describe, test, expect } from 'vitest';
import { lintJsx, lintCss } from '../tools/lib/source-lint.mjs';
import { typecheck } from '../tools/lib/typecheck.mjs';

const ids = (r) => r.findings.map((f) => f.id);

describe('lint of a page', () => {
  const bad = `
    import { Button } from '../../../src/components/Button.jsx';
    import { TextInput } from '../../../src/components/TextInput.jsx';
    export const Page = () => (
      <div className="known nope" style={{ marginTop: -12, padding: 13, borderRadius: 9, color: '#888', fontWeight: 600 }}>
        <button>Go</button>
        <input type="checkbox" />
        <TextInput label="Email" placeholder="name@example.com" />
        <TextInput labelPlacement="none" />
        <Button label="Submit" />
      </div>
    );`;
  const found = lintJsx('project/x/page.jsx', bad, { classes: new Set(['known']) });
  test('finds what the constitution forbids, each with its rule', () => {
    expect(new Set(ids(found))).toEqual(new Set(['negative-margin', 'raw-size', 'raw-color', 'font-weight', 'native-control', 'placeholder-with-label', 'unlabelled-field', 'button-label', 'unknown-class']));
    expect(found.findings.every((f) => f.line > 0 && f.message.length > 20)).toBe(true);
  });
  test('says what to write instead', () => {
    expect(found.findings.find((f) => f.id === 'raw-size' && /13/.test(f.snippet)).message).toMatch(/--bui-spacing-/);
    expect(found.findings.find((f) => f.id === 'raw-color').message).toMatch(/--bui-text-and-icon/);
  });
  test('a good page passes, and an exception needs its reason', () => {
    const good = `export const P = () => (<Stack relation="related"><TextInput label="Email" /><Button variant="primary" label="Save changes" /></Stack>);`;
    expect(lintJsx('p.jsx', good, { classes: new Set() }).findings).toEqual([]);
    const kept = `// lint-ok native-control: a hidden trigger of a library\nexport const P = () => <button>x</button>;`;
    expect(lintJsx('p.jsx', kept).findings).toEqual([]);
    expect(lintJsx('p.jsx', `// lint-ok native-control\nexport const P = () => <button>x</button>;`).findings.length).toBe(1);
  });
});

describe('lint of a stylesheet', () => {
  const css = `
    .a { margin-top: -8px; padding: 13px; color: #fff; font-weight: 600; border-radius: var(--bui-radius-custom-14); }
    .b .bui-button { color: red }
    .c { gap: var(--bui-rel-related); color: var(--bui-text-and-icon-primary) }
    .d[data-x="1"] { margin: 0 auto }
    .e { transition: opacity 0.2s }`;
  const found = lintCss('x.css', css);
  test('finds raw values and restyling of the system, and lets tokens and zeros pass', () => {
    expect(ids(found).sort()).toEqual(['custom-radius', 'font-weight', 'negative-margin', 'raw-color', 'raw-color', 'raw-size', 'system-override'].sort());
  });
});

describe('the contract of the components for the code that uses them', () => {
  const page = (body) => ({ 'project/zz/example/page.jsx': `import { Button } from '../../../src/components/Button.jsx';\nimport { Stack } from '../../../src/components/Layout.jsx';\nimport { Card } from '../../../src/components/Card.jsx';\nexport const P = () => (${body});` });
  const run = async (body) => (await typecheck({ virtual: page(body), only: true, incremental: false })).problems.filter((p) => p.startsWith('project/zz'));
  test('a misspelled prop and a value outside the list are errors', async () => {
    for (const [body, word] of [['<Button variant="primery" />', 'primery'], ['<Button lable="Pay" />', 'lable'], ['<Button size="huge" />', 'huge'], ['<Stack relation="closeish" />', 'closeish']]) {
      expect((await run(body)).join('\n'), body).toContain(word);
    }
  });
  test('what a component takes beside its props is not an error', async () => {
    expect(await run('<Stack><Card className="x" style={{ width: 4 }}>x</Card><Button label="Go" onClick={() => {}} type="submit" /></Stack>')).toEqual([]);
  });
});
