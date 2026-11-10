// The type check of the sources with TypeScript (checkJs): .jsx and plain .js under src, site and project. The .js files built from .jsx are output, not source:
// they are read when something imports them, but what the compiler says about them is dropped (esbuild loses the JSDoc casts there).
//
// Two views of a component. Inside the system (src/components and the modules beside src/index) a component is what its code is: a function with destructured props,
// where every name looks required, so the errors about missing or loosely typed props at its call sites are skipped (SKIP).
// For the code that uses the system (a page of a project, a story, a template, the site) a described component is its contract: the props that describe() lists and what its code
// takes beside them (types/index.d.ts), so a prop that does not exist, a misspelled name or a written value outside the list of a prop is an error there, with the values that are allowed.
import { readdir, mkdir, writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, resolve } from 'node:path';
import ts from 'typescript';

export const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TYPES = join(root, 'types', 'index.d.ts');
const SHIMS = join(root, 'node_modules', '.cache', 'baseui-contract');
const rel = (file) => relative(root, file).split('\\').join('/');
/** A file of the system (not one that uses it): a component, or a module beside src/index. */
const isSystem = (file) => /^src\/(components\/[^/]+|[^/]+)$/.test(file);
const usesSystem = (file) => { const f = rel(file); return /^(src|site|project)\//.test(f) && !isSystem(f); };
const sourceOf = (file) => (existsSync(`${file}x`) ? `${file}x` : file);   // Button.js is built from Button.jsx

/** The sources: .jsx, and .js with no .jsx beside it, under src, site and project (not the tests). */
export async function sources() {
  const files = [];
  async function walk(dir) {
    const entries = await readdir(dir, { withFileTypes: true });
    const names = new Set(entries.map((e) => e.name));
    for (const e of entries) {
      const p = join(dir, e.name);
      if (e.isDirectory()) { if (e.name !== 'tests') await walk(p); }
      else if (e.name.endsWith('.jsx') || (e.name.endsWith('.js') && !names.has(`${e.name}x`))) files.push(p.slice(root.length + 1));
    }
  }
  for (const d of ['src', 'site', 'project']) await walk(join(root, d));
  return files;
}

/** The names a module exports, through its `export * from` too. */
async function exportsOf(file, cache) {
  if (cache.has(file)) return cache.get(file);
  const names = new Set();
  cache.set(file, names);
  if (!existsSync(file)) return names;
  const sf = ts.createSourceFile(file, await readFile(file, 'utf8'), ts.ScriptTarget.Latest, false, ts.ScriptKind.JSX);
  for (const s of sf.statements) {
    const exported = ts.canHaveModifiers(s) && ts.getModifiers(s)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    if (exported && (ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s)) && s.name) names.add(s.name.text);
    if (exported && ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) if (ts.isIdentifier(d.name)) names.add(d.name.text);
    if (ts.isExportDeclaration(s)) {
      if (s.exportClause && ts.isNamedExports(s.exportClause)) for (const e of s.exportClause.elements) names.add(e.name.text);
      else if (!s.exportClause && s.moduleSpecifier && ts.isStringLiteral(s.moduleSpecifier) && s.moduleSpecifier.text.startsWith('.')) {
        for (const n of await exportsOf(sourceOf(resolve(dirname(file), s.moduleSpecifier.text)), cache)) names.add(n);
      }
    }
  }
  return names;
}

/**
 * The view of the system for the code that uses it: for each module of the system, a declaration that exports everything the module does,
 * with the described components as their contract (a named export wins over `export *`). Returns the source file -> its declaration.
 */
async function contract(files) {
  /** The components that describe() gives a contract: `export function Name(props: NameProps)` in types/index.d.ts. */
  const described = new Set([...(await readFile(TYPES, 'utf8')).matchAll(/^export function (\w+)\(props: \1Props\)/gm)].map((m) => m[1]));
  const cache = new Map();
  const shims = new Map();
  for (const f of files.filter(isSystem)) {
    const typed = [...(await exportsOf(join(root, f), cache))].filter((n) => described.has(n));
    if (!typed.length) continue;
    const shim = join(SHIMS, `${f}.d.ts`);
    const from = (to) => { const r = relative(dirname(shim), to).split('\\').join('/'); return r.startsWith('.') ? r : `./${r}`; };
    await mkdir(dirname(shim), { recursive: true });
    const text = `export * from '${from(join(root, f))}';\nexport { ${typed.join(', ')} } from '${from(TYPES)}';\n`;
    if (!existsSync(shim) || (await readFile(shim, 'utf8')) !== text) await writeFile(shim, text);
    shims.set(join(root, f), shim);
    if (f.endsWith('.jsx')) shims.set(join(root, f.slice(0, -1)), shim);   // an import of the built Button.js is the same module
  }
  return shims;
}

// A JS component's props come from its destructuring, where every name looks required; the real prop contract is describe() (and types/), so errors about missing or loosely typed
// props at call sites (TS2739-41, TS2345, TS2322, TS2353) are skipped, except at a call of a described component from the code that uses the system: there the contract is known.
const SKIP = new Set([2739, 2740, 2741, 2345, 2353, 2322, 2786, 2607]);
/** The JSX element a diagnostic is about, and its attribute when it starts at the name of one (otherwise it starts at the name of the tag). */
function elementAt(sf, pos) {
  let node = sf;
  for (;;) { const child = node.forEachChild((c) => (c.getStart(sf) <= pos && pos < c.end ? c : undefined)); if (!child) break; node = child; }
  for (let n = node; n; n = n.parent) {
    if (ts.isJsxAttribute(n)) return n.name.getStart(sf) === pos ? { el: n.parent.parent, attr: n } : null;
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) return n.tagName.getStart(sf) === pos ? { el: n, attr: null } : null;
    if (ts.isJsxSpreadAttribute(n) || ts.isJsxExpression(n)) return null;
  }
  return null;
}
const codesOf = (m, into = new Set()) => { if (typeof m !== 'string') { into.add(m.code); for (const n of m.next || []) codesOf(n, into); } return into; };
/** A value that is written at the call: "primary", {16}, {true}, a bare attribute. A value that comes from a variable is a `string` for a JS file, whatever it holds, so it is not judged. */
function isLiteral(init) {
  if (!init || ts.isStringLiteral(init)) return true;
  const e = ts.isJsxExpression(init) ? init.expression : null;
  return !!e && (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e) || ts.isNumericLiteral(e) || e.kind === ts.SyntaxKind.TrueKeyword || e.kind === ts.SyntaxKind.FalseKeyword
    || (ts.isPrefixUnaryExpression(e) && ts.isNumericLiteral(e.operand)));
}
/** The message, with the reasons under it (the first of each level: the last one says what is wrong). */
function messageOf(d) {
  const out = [];
  for (let m = d.messageText; m; m = typeof m === 'string' ? null : m.next?.[0]) out.push(typeof m === 'string' ? m : m.messageText);
  return out.length > 2 ? `${out[0]} ${out[out.length - 1]}` : out.join(' ');
}

/**
 * Checks the sources. `virtual` adds files that are not on the disk ({ 'project/x/page.jsx': text }): with `only`, they alone are the roots (a test of the check itself).
 * Returns { problems: ['file(line,col): error TSxxxx: message'], files: number }.
 */
export async function typecheck({ virtual = {}, only = false, incremental = true } = {}) {
  const all = await sources();
  const made = Object.keys(virtual).map((f) => join(root, f));
  const roots = only ? made : [...all.map((f) => join(root, f)), ...made];
  const options = {
    allowJs: true, checkJs: true, noEmit: true, jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler, target: ts.ScriptTarget.ES2022,
    lib: ['lib.es2023.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'], skipLibCheck: true, strict: false, noImplicitAny: false, allowImportingTsExtensions: true,
    types: [], maxNodeModuleJsDepth: 0,
    // a second run checks only what changed since the first (the state of the compiler is kept in node_modules/.cache)
    ...(incremental && !only ? { incremental: true, tsBuildInfoFile: join(root, 'node_modules/.cache/baseui-typecheck.tsbuildinfo') } : {}),
  };
  const shims = await contract(all);
  const host = options.incremental ? ts.createIncrementalCompilerHost(options) : ts.createCompilerHost(options, true);
  const texts = new Map(Object.entries(virtual).map(([f, text]) => [join(root, f), text]));
  const { readFile: read, fileExists: exists } = host;
  host.readFile = (f) => (texts.has(f) ? texts.get(f) : read.call(host, f));
  host.fileExists = (f) => texts.has(f) || exists.call(host, f);
  const cache = ts.createModuleResolutionCache(root, (x) => x, options);
  host.resolveModuleNameLiterals = (literals, containingFile, redirected, opts, containingSourceFile) => literals.map((literal) => {
    const mode = containingSourceFile ? ts.getModeForUsageLocation(containingSourceFile, literal, opts) : undefined;
    const r = ts.resolveModuleName(literal.text, containingFile, opts, host, cache, redirected, mode);
    const shim = r.resolvedModule && usesSystem(containingFile) && shims.get(r.resolvedModule.resolvedFileName);
    return shim ? { resolvedModule: { resolvedFileName: shim, extension: ts.Extension.Dts, isExternalLibraryImport: false } } : r;
  });

  const built = options.incremental ? ts.createIncrementalProgram({ rootNames: roots, options, host }) : null;
  const program = built ? built.getProgram() : ts.createProgram({ rootNames: roots, options, host });
  const diagnostics = [...program.getSyntacticDiagnostics(), ...program.getSemanticDiagnostics()];
  if (built) built.emit();   // noEmit: only the state for the next run is written
  const checker = program.getTypeChecker();
  /**
   * A problem with the contract of a described component at a call from the code that uses the system: a prop that the component does not have, or a written value that its prop does not take.
   * (A value from a variable or an object built elsewhere is left alone: a JS file widens it, so the compiler cannot tell a right one from a wrong one.)
   */
  const byContract = (d) => {
    const at = d.file && d.start != null ? elementAt(d.file, d.start) : null;
    if (!at) return false;
    let symbol = checker.getSymbolAtLocation(at.el.tagName);
    if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
    if (!symbol?.declarations?.some((decl) => decl.getSourceFile().fileName === TYPES)) return false;
    const codes = codesOf(d.messageText);
    const unknown = codes.has(2339) || codes.has(2353) || codes.has(2561) || /does not exist/.test(ts.flattenDiagnosticMessageText(d.messageText, ' '));
    return unknown || (!!at.attr && isLiteral(at.attr.initializer));
  };
  const isBuilt = (f) => f.endsWith('.js') && existsSync(join(root, `${f}x`));
  const problems = [];
  for (const d of diagnostics) {
    if (!d.file) continue;
    const f = rel(d.file.fileName);
    if (!/^(src|site|project)\//.test(f) || isBuilt(f)) continue;   // only our sources count (the compiled icon bundles in lib/ are not checked)
    if (SKIP.has(d.code) && !(usesSystem(d.file.fileName) && byContract(d))) continue;
    const { line, character } = d.file.getLineAndCharacterOfPosition(d.start);
    problems.push(`${f}(${line + 1},${character + 1}): error TS${d.code}: ${messageOf(d)}`);
  }
  return { problems, files: roots.length };
}
