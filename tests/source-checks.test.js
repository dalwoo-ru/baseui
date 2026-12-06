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
    expect(new Set(ids(found))).toEqual(new Set(['negative-margin', 'raw-size', 'raw-color', 'font-weight', 'native-control', 'placeholder-with-label', 'unlabelled-field', 'button-label', 'unknown-class', 'field-type']));
    expect(found.findings.every((f) => f.line > 0 && f.message.length > 20)).toBe(true);
  });
  test('says what to write instead', () => {
    expect(found.findings.find((f) => f.id === 'raw-size' && /13/.test(f.snippet)).message).toMatch(/--bui-spacing-/);
    expect(found.findings.find((f) => f.id === 'raw-color').message).toMatch(/--bui-text-and-icon/);
  });
  test('a good page passes, and an exception needs its reason', () => {
    const good = `export const P = () => (<Stack relation="related"><TextInput label="Email" type="email" /><Button variant="primary" label="Save changes" /></Stack>);`;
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
    expect(ids(found).sort()).toEqual(['custom-radius', 'font-weight', 'negative-margin', 'raw-color', 'raw-color', 'raw-motion', 'raw-size', 'system-override'].sort());   // a time written by hand was let through until rule M3 named the motion tokens as the only times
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

describe('the rules that were read by eye, in the form a lint can hold', () => {
  const ids = (r) => r.findings.map((f) => f.id).sort();
  test('D7: the color of a status stands where the selector names the status', () => {
    expect(ids(lintCss('p.css', '.promo { color: var(--bui-extensions-text-and-icon-success); }'))).toEqual(['status-color']);
    expect(ids(lintCss('p.css', '.row[data-status="success"], .row--error { color: var(--bui-extensions-text-and-icon-success); }\n.promo { color: var(--bui-text-and-icon-accent); }'))).toEqual([]);
  });
  test('M3: a time comes from the tokens, nothing moves without end, a hover does not wait', () => {
    expect(ids(lintCss('p.css', '.a { transition: opacity 200ms; }\n.b { animation: spin 1s linear infinite; }\n.c:hover { transition-delay: 300ms; }'))).toEqual(['delayed-feedback', 'endless-motion', 'raw-motion', 'raw-motion']);
    expect(ids(lintCss('p.css', '.a { transition: opacity var(--bui-duration-150) var(--bui-ease-out); }\n.b { animation-delay: 0s; }'))).toEqual([]);
  });
  test('D2: a class made pressable answers to the pointer and to the keyboard', () => {
    expect(ids(lintCss('p.css', '.tile { cursor: pointer; }\n.tile:hover { opacity: 0.8; }'))).toEqual(['no-states']);
    expect(ids(lintCss('p.css', '.tile { cursor: pointer; }\n.tile:hover { opacity: 0.8; }\n.tile:focus-visible { outline: 2px solid; }'))).toEqual([]);
  });
  test('U8: the control fits the number of options, where the source says the number', () => {
    const two = `const yn = [{ value: 'y' }, { value: 'n' }];\nexport const P = () => <SelectInput label="Ship" options={yn} />;`;
    expect(ids(lintJsx('p.jsx', two))).toEqual(['control-for-choice']);
    expect(ids(lintJsx('p.jsx', `export const P = () => <RadioGroup options={[1, 2, 3, 4, 5, 6, 7, 8].map((v) => ({ value: v }))} />;`))).toEqual([]);   // not a list the source spells out
    expect(ids(lintJsx('p.jsx', `export const P = () => <RadioGroup label="Day" options={[{ value: 1 }, { value: 2 }, { value: 3 }, { value: 4 }, { value: 5 }, { value: 6 }, { value: 7 }, { value: 8 }]} />;`))).toEqual(['control-for-choice']);
    expect(ids(lintJsx('p.jsx', `export const P = ({ list }) => <SelectInput label="Ship" options={list} />;`))).toEqual([]);
  });
  test('D4: a Card takes its corner from its size', () => {
    expect(ids(lintJsx('p.jsx', `export const P = () => <Card radius={24}>x</Card>;`))).toEqual(['fixed-radius']);
    expect(ids(lintJsx('p.jsx', `export const P = () => <><Card>x</Card><Card radius="fit">y</Card></>;`))).toEqual([]);
  });
  test('U17: a button that works shows it, it is not disabled in silence', () => {
    expect(ids(lintJsx('p.jsx', `export const P = ({ saving }) => <Button label="Save changes" disabled={saving} />;`))).toEqual(['busy-disabled']);
    expect(ids(lintJsx('p.jsx', `export const P = ({ saving, last }) => <><Button label="Save changes" loading={saving} /><Button label="Next step" disabled={last} /></>;`))).toEqual([]);
  });
  test('U18: a field for an email or a phone says so', () => {
    expect(ids(lintJsx('p.jsx', `export const P = () => <><TextInput label="Email" /><TextInput label="Phone" type="text" /></>;`))).toEqual(['field-type', 'field-type']);
    expect(ids(lintJsx('p.jsx', `export const P = () => <><TextInput label="Email" type="email" /><TextInput label="Phone" type="tel" /><TextInput label="Name" /></>;`))).toEqual([]);
  });
});

describe('the bypasses a model found', () => {
  const ids = (r) => r.findings.map((f) => f.id).sort();
  test('a color in a variable of a page is a color written by hand; the theme of the project is where it is written', () => {
    expect(ids(lintCss('project/x/example/example.css', '.chart { --series-1: #5b46e8; }'))).toEqual(['raw-color']);
    expect(ids(lintCss('project/x/x.css', ':root { --x-accent: #5b46e8; --bui-background-accent: var(--x-accent); }'))).toEqual([]);
    expect(ids(lintCss('project/x/example/example.css', '.chart { --series-1: var(--bui-chart-1); --w: 40%; }'))).toEqual([]);
  });
  test('a project does not write a type scale of its own', () => {
    expect(ids(lintCss('project/x/x.css', ':root { --bui-text-base: 14px; --bui-header-sm: 22px; }'))).toEqual(['own-scale', 'own-scale']);
  });
  test('U11 in the source: a button disabled until the form is right', () => {
    expect(ids(lintJsx('p.jsx', `export const P = ({ issues, valid }) => <><Button label="Publish survey" disabled={issues.length > 0} /><Button label="Save changes" disabled={!valid} /></>;`))).toEqual(['disabled-until-valid', 'disabled-until-valid']);
    expect(ids(lintJsx('p.jsx', `export const P = ({ first, locked }) => <><Button label="Go back" disabled={first} /><Button label="Edit item" disabled={locked} /></>;`))).toEqual([]);
  });
});

describe('a status color under another name', () => {
  const ids = (r) => r.findings.map((f) => f.id).sort();
  test('a variable that takes the color of a status says the status in its name', () => {
    expect(ids(lintCss('project/x/x.css', ':root { --x-nps-mid: var(--bui-extensions-background-warning); --x-note: var(--bui-extensions-background-light-warning); }'))).toEqual(['status-color', 'status-color']);
    expect(ids(lintCss('project/x/x.css', ':root { --x-error-line: var(--bui-extensions-border-critical); --x-live: var(--bui-chart-2); }'))).toEqual([]);
  });
});
