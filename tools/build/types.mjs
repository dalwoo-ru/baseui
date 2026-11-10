#!/usr/bin/env node
// Builds types/index.d.ts from the describe() metadata of every exported component, so props are documented once.
// Prop types in describe() are short TypeScript-like strings; one that does not parse as a type becomes `any`.
// The contract of a component is what it describes, and what its code takes beside that: the names it reads without describing them (className, style, ref),
// and where the rest of its props goes: to an element (the attributes of HTML) or to another described component (its props). That part is read from the source,
// so a page that passes a prop the component drops is told so by the type check (tools/check/typecheck.mjs), and one that passes `onClick` to an IconButton is not.
//
//   node tools/build/types.mjs
import { mkdir, writeFile, readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import ts from 'typescript';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const lib = await import(join(root, 'src', 'index.js'));

const parses = (type) => {
  const sf = ts.createSourceFile('t.ts', `type T = ${type};`, ts.ScriptTarget.Latest);
  return sf.parseDiagnostics.length === 0;
};
// `(value) => void` -> `(value: any) => void`: describe() leaves obvious parameter types out.
const typed = (type) => type.replace(/\(([^()]*)\)\s*=>/g, (all, params) => `(${params.split(',').map((p) => (p.trim() && !p.includes(':') && /^\w+$/.test(p.trim()) ? `${p.trim()}: any` : p)).join(',')}) =>`);
// `{ start, end }` -> `{ start: any; end: any }`, `{ navigateTo(date) }` -> `{ navigateTo(date: any): any }`
const members = (type) => type
  .replace(/(\w+)\(([^()]*)\)(?=\s*[;,}])/g, (all, name, params) => `${name}(${params.split(',').map((p) => (/^\s*\w+\s*$/.test(p) ? `${p.trim()}: any` : p)).join(',')}): any`)
  .replace(/([{;,]\s*)(\w+)(\??)(\s*)(?=[;,}])/g, (all, pre, name, opt, sp) => `${pre}${name}${opt}: any${sp}`);
const clean = (type) => {
  const t = members(typed(type.replace(/,?\s*…/g, '')).replace(/pixel\(\)|proportional\(\)/g, 'ColumnWidth').replace(/^RefObject\b(?!<)/, 'RefObject<any>').replace(/^function$/, '(...args: any[]) => any').replace(/\bfunction\b/, '((...args: any[]) => any)'));
  return parses(t) ? t : 'any';
};
const key = (name) => (/^[A-Za-z_$][\w$]*$/.test(name) ? name : JSON.stringify(name));

// --- what a component takes beside what it describes, from its source -------------------------------------------------------------------------------------------
/** The first parameter of a component: the names it reads, and the name of the rest. */
function paramsOf(fn) {
  const p = fn.parameters[0];
  const names = [];
  let rest = null;
  if (p && ts.isObjectBindingPattern(p.name)) {
    for (const el of p.name.elements) {
      if (el.dotDotDotToken) rest = el.name.getText();
      else names.push((el.propertyName || el.name).getText().replace(/^['"]|['"]$/g, ''));
    }
  } else if (p && ts.isIdentifier(p.name)) rest = p.name.text;   // (props) => <Stack {...props} />
  return { names, rest };
}
/** The tags the rest of the props is spread on (`<div {...rest}>`, `<Button {...props}>`); `other` when it goes somewhere else (a helper, a hook). */
function targetsOf(fn, rest) {
  const tags = new Set();
  let other = false;
  const visit = (node) => {
    if (ts.isJsxSpreadAttribute(node) && ts.isIdentifier(node.expression) && node.expression.text === rest) tags.add(node.parent.parent.tagName.getText());
    else if (ts.isIdentifier(node) && node.text === rest && !ts.isBindingElement(node.parent) && !ts.isParameter(node.parent)) other = true;
    else node.forEachChild(visit);
  };
  if (fn.body) visit(fn.body);
  return { tags: [...tags], other };
}
const taken = new Map();   // the name of a component -> { names, rest, tags, other }
async function read(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, e.name);
    if (e.isDirectory()) { await read(file); continue; }
    if (!e.name.endsWith('.jsx')) continue;
    const sf = ts.createSourceFile(file, await readFile(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.JSX);
    const add = (name, fn) => {
      if (taken.has(name) || !fn) return;
      const { names, rest } = paramsOf(fn);
      taken.set(name, { names, rest, ...(rest ? targetsOf(fn, rest) : { tags: [], other: false }) });
    };
    // a function, an arrow, or one of them in a wrapper (forwardRef, memo)
    const fnOf = (init) => (!init ? null : ts.isArrowFunction(init) || ts.isFunctionExpression(init) ? init : ts.isCallExpression(init) ? init.arguments.map(fnOf).find(Boolean) : null);
    for (const st of sf.statements) {
      if (!(ts.canHaveModifiers(st) && ts.getModifiers(st)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword))) continue;
      if (ts.isFunctionDeclaration(st) && st.name) add(st.name.text, st);
      if (ts.isVariableStatement(st)) for (const d of st.declarationList.declarations) if (ts.isIdentifier(d.name)) add(d.name.text, fnOf(d.initializer));
    }
  }
}
await read(join(root, 'src', 'components'));
const isDescribed = (name) => /^[A-Z]/.test(name) && typeof lib[name] === 'function' && !!lib[name].__docgenInfo;
const union = (names) => names.map((n) => JSON.stringify(n)).join(' | ');
const HTML = 'AllHTMLAttributes<HTMLElement>';
/** The names of the attributes of HTML, as the types of React have them (asked of the compiler once). */
const htmlKeys = await (async () => {
  const probe = join(root, 'node_modules', '.cache', 'baseui-html-keys.ts');
  await mkdir(dirname(probe), { recursive: true });
  await writeFile(probe, `import type { AllHTMLAttributes } from 'react';\nexport type K = keyof ${HTML};\n`);
  const program = ts.createProgram([probe], { noEmit: true, skipLibCheck: true, types: [], module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022 });
  const alias = program.getSourceFile(probe).statements.find(ts.isTypeAliasDeclaration);
  const type = program.getTypeChecker().getTypeAtLocation(alias.name);
  return new Set((type.types || []).map((t) => t.value).filter((v) => typeof v === 'string'));
})();
if (!htmlKeys.has('className')) throw new Error('types: the attributes of HTML were not read from the types of React');
/**
 * What the props of a component extend, and the names it takes as they are: the props of the components its rest goes to, the attributes of the element when it goes to an element
 * (of that tag when the tag is written, of any element when it is a variable or a part of Base UI), and the names it reads without describing them.
 */
function basesOf(name, own) {
  const t = taken.get(name);
  if (!t) return { bases: [`Omit<${HTML}, ${union(own)}>`], loose: [], ref: true };   // its source was not found: nothing is refused
  const bases = [];
  const omit = [union(own)];
  const parents = t.tags.filter((tag) => tag !== name && isDescribed(tag));
  for (const parent of parents) { bases.push(`Omit<${parent}Props, ${omit.join(' | ')}>`); omit.push(`keyof ${parent}Props`); }
  const elements = t.tags.filter((tag) => !isDescribed(tag) || tag === name);
  const toElement = !!t.rest && (t.other || !t.tags.length || elements.length > 0);
  const oneTag = !t.other && elements.length === 1 && /^[a-z][a-z0-9]*$/.test(elements[0]) ? elements[0] : null;
  if (toElement) bases.push(`Omit<${oneTag ? `ComponentProps<'${oneTag}'>` : HTML}, ${omit.join(' | ')}>`);
  // read by name and not described: an attribute of HTML keeps its type, anything else is taken as it is
  const extra = t.names.filter((n) => !own.includes(n) && n !== 'ref' && n !== 'key' && /^[A-Za-z_$][\w$]*$/.test(n));
  const html = extra.filter((n) => htmlKeys.has(n));
  if (html.length && !toElement && !parents.length) bases.push(`Pick<${HTML}, ${union(html)}>`);
  return { bases, loose: extra.filter((n) => !htmlKeys.has(n)), ref: !own.includes('ref') && !(toElement && oneTag) && (t.names.includes('ref') || !!t.rest) };
}

const out = [
  '// Generated by tools/build/types.mjs from describe() in src/components. Do not edit.',
  "import type { ReactNode, ReactElement, Ref, RefObject, ElementType, ComponentType, ComponentProps, AllHTMLAttributes } from 'react';",
  '',
  'export type ISODateString = string;',
  '/** The width of a column of a Table as `pixel()` and `proportional()` give it. */',
  'export type ColumnWidth = { type: string; value: any; minWidth?: any };',
  '',
];
for (const [name, value] of Object.entries(lib).sort(([a], [b]) => a.localeCompare(b))) {
  const info = value && value.__docgenInfo;
  if (!/^[A-Z]/.test(name) || typeof value !== 'function') {
    if (typeof value === 'function') out.push(`export function ${name}(...args: any[]): any;`);
    continue;
  }
  if (!info) { out.push(`export const ${name}: ComponentType<any>;`); continue; }
  const props = Object.entries(info.props).map(([prop, p]) => {
    const doc = [p.description, p.defaultValue ? `@default ${p.defaultValue.value}` : ''].filter(Boolean).map((l) => ` * ${l.replace(/\*\//g, '* /')}`).join('\n');
    return `  /**\n${doc}\n   */\n  ${key(prop)}?: ${clean(p.tsType.name)};`.replace(/^ \*/gm, '   *');
  });
  const own = [...new Set([...Object.keys(info.props), 'children'])];
  const { bases, loose, ref } = basesOf(name, own);
  out.push(`export interface ${name}Props${bases.length ? ` extends ${bases.join(', ')}` : ''} {`, ...props, ...(info.props.children ? [] : ['  children?: ReactNode;']), ...loose.map((n) => `  /** Read by the component, not described */\n  ${n}?: any;`), ...(ref ? ['  ref?: Ref<any>;'] : []), '  [dataAttribute: `data-${string}`]: string | number | boolean | undefined;', '  [ariaAttribute: `aria-${string}`]: string | number | boolean | undefined;', '}');
  out.push(`/** ${(info.description || '').replace(/\*\//g, '* /')} */`, `export function ${name}(props: ${name}Props): ReactElement | null;`, '');
}
await mkdir(join(root, 'types'), { recursive: true });
await writeFile(join(root, 'types', 'index.d.ts'), `${out.join('\n')}\n`);
console.log(`types/index.d.ts: ${Object.keys(lib).length} exports`);
