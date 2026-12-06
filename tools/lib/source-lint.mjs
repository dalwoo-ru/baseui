// The lint of the sources: what a page must not write, found by reading the file (no browser, milliseconds), with what to write instead.
// It holds the part of the constitution that is a fact of the source, which the audit of the rendered page sees late or not at all: a color or a gap written by hand (D1),
// a native control where the system has a component (D2), a negative margin (H8), a third font weight (H9), a placeholder beside a label, a class that no stylesheet defines,
// a component of the system restyled from the CSS of a project. A finding says the rule, the place and the replacement, so the one who wrote it can fix it without a look.
//
// It reads the code that uses the system (the pages and the CSS of the projects, the templates), never the system itself.
// What was there before the lint is its baseline (lint-baseline.json beside the code): a known finding does not fail, a new one does, and the baseline only shrinks.
// A finding that is right for its place is kept with a comment on its line or on the line above, with the reason: `lint-ok <id>: <why>`.
import ts from 'typescript';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root, projects } from './projects.mjs';
import { VAGUE_LABELS } from '../../src/constitution/words.js';

/** The findings: the rule of the constitution each one holds, and what to write instead. */
export const LINT = {
  'raw-color': { rule: 'D1', fix: 'Take the token of its job: a text `var(--bui-text-and-icon-primary|secondary|accent)`, a background `var(--bui-background-primary|secondary|tertiary|accent)`, a border `var(--bui-border-primary)`, a status `var(--bui-extensions-…)`; the list is docs/foundations/color.md' },
  'raw-size': { rule: 'D1', fix: 'Take it from the scale' },
  'negative-margin': { rule: 'H8', fix: 'Put the block in the group it belongs to (`Stack relation`, `Group`) instead of pulling it; a row that must reach the edges of the screen is a `Bleed`' },
  'font-weight': { rule: 'H9', fix: 'Take bold (`var(--bui-font-weight-bold)`) for what leads or regular for the rest; semi-bold comes only from the components that carry it' },
  'custom-radius': { rule: 'D4', fix: 'Take a radius of the named scale (`var(--bui-radius-sm…4xl|full)`). A custom radius is for concentric corners (the outer radius minus the padding) or when the person asks for it: then say so in the comment' },
  'native-control': { rule: 'D2', fix: 'Use the component of the system' },
  'placeholder-with-label': { rule: 'A6', fix: 'Remove `placeholder`: with a label on, a field has none unless the person asks for it (and never an example of an email). If the person asked, say so in the comment' },
  'unlabelled-field': { rule: 'A6', fix: 'A field with no visible label has its placeholder as its only hint: give it a `placeholder`, and a `label` for a screen reader' },
  'button-label': { rule: 'C1', fix: 'Start the label with a verb and name the outcome: "Save changes", "Create account", "Pay $89"' },
  'password-field': { rule: 'D2', fix: 'A password is a `PasswordInput` (the text hidden and a button that shows it), not a Text Input with `type="password"`' },
  'search-field': { rule: 'D14', fix: 'A search is a `SearchInput` (no visible label, the search icon, the clear button), not a Text Input' },
  'unknown-class': { rule: null, fix: 'No stylesheet defines it, so it does nothing. Use a class that exists or a component of the system (`Stack`, `Group`, `Grid`, `Bleed`); a new class is written in the CSS of the project first' },
  'system-override': { rule: 'D2', fix: 'A project does not restyle a component of the system from outside. Use a prop of the component; if there is none, add an optional prop or a class hook to the component (its default is the old look)' },
  'own-scale': { rule: 'H2', fix: 'The type scale is the one of the system. For a product with dense data set `data-text-base="14"` on `<html>`: the whole scale steps down with it. For one bigger line take a bigger step (`var(--bui-text-xl)`, a header)' },
  'status-color': { rule: 'D7', fix: 'A color of a status (success, warning, error) stands only where the selector says which status it is (`[data-status="error"]`, `.x--success`, `[aria-invalid]`): name the status in the selector, or take a neutral or an accent token. A status that is one by its meaning keeps the line with `lint-ok status-color: <which status it shows>`' },
  'raw-motion': { rule: 'M3', part: 'M3.1', fix: 'Take the time from the motion tokens: `var(--bui-duration-150)` for a hover or a press, `var(--bui-duration-300)` for a panel, `var(--bui-duration-500)` for a page' },
  'endless-motion': { rule: 'M3', part: 'M3.7', fix: 'Nothing moves without end but a sign that something loads (`Spinner`, `Skeleton`). Remove `infinite`, or keep the line with `lint-ok endless-motion: <what is loading>`' },
  'delayed-feedback': { rule: 'M3', part: 'M3.4', fix: 'A hover, a press and a focus answer at once: remove the delay' },
  'no-states': { rule: 'D2', part: 'D2.2', fix: 'What a page makes pressable with a class of its own (`cursor: pointer`) has a `:hover` and a `:focus-visible` style in the same stylesheet, or is a component of the system (`Button`, `Link`, `ClickableCard`)' },
  'control-for-choice': { rule: 'U8', fix: 'Match the control to the number of options: two are a `Switch`, a `Checkbox` or a `SegmentedControl`; 2 to 7 a `RadioGroup`; 2 to 5 views a `SegmentedControl`; more a `SelectInput`, a long list a `ComboboxInput`' },
  'fixed-radius': { rule: 'D4', part: 'D4.2', fix: 'A surface takes its corner from its size: leave `radius` of a Card out (`fit`). A fixed corner is for a request of the person: keep the line with `lint-ok fixed-radius: <who asked>`' },
  'disabled-until-valid': { rule: 'U11', fix: 'Keep the button active. On press, show what is missing next to the fields (`validate` on a field, `useFieldErrors`), or list it beside the button, and move the focus to the first of them' },
  'busy-disabled': { rule: 'U17', part: 'U17.1', fix: 'A button that works shows it: `loading={…}` instead of `disabled={…}` (it keeps its label and its width, and cannot be pressed twice), or give the request to `clickAction` and the button shows it by itself' },
  'field-type': { rule: 'U18', part: 'U18.1', fix: 'Say what the field takes: `type="email"` for an email, `type="tel"` for a phone (a phone shows the right keyboard; the `Form` is `novalidate`, so no bubble of the browser appears)' },
  'no-outline': { rule: 'A5', fix: 'Leave the focus ring of the system: remove `outline: none`. When the ring is drawn another way in that place, keep the line with `lint-ok no-outline: <how the focus is seen there>`' },
  important: { rule: 'D2', fix: 'Remove `!important`: make the selector as specific as it needs, or use a prop or a class hook of the component' },
};

const SPACING = { 0: 'pair', 4: 'hair', 8: 'tight', 12: 'item', 16: 'related', 24: 'group', 40: 'section' };
/** The tokens of the scale by their value in px, from tokens.css. */
const scale = (() => {
  const css = readFileSync(join(root, 'tokens.css'), 'utf8');
  const map = (re) => Object.fromEntries([...css.matchAll(re)].map((m) => [Number(m[2]), m[1]]).reverse());
  return { spacing: map(/--bui-spacing-([\d-]+):\s*(\d+)px/g), radius: map(/--bui-radius-((?!custom)[a-z0-9]+):\s*(\d+)(?:px)?;/g) };
})();
const px = (v) => { const m = String(v).trim().match(/^(-?\d+(?:\.\d+)?)(px)?$/); return m ? Math.abs(Number(m[1])) : null; };
function sizeHint(kind, value) {
  const n = px(value);
  if (kind === 'radius') return n != null && scale.radius[n] ? `\`var(--bui-radius-${scale.radius[n]})\`` : 'a radius of the named scale: `var(--bui-radius-sm|md|lg|xl|2xl|3xl|4xl|full)`';
  if (kind === 'type') return 'a type token: `var(--bui-text-xs|sm|base|lg|xl…)` for a text, `var(--bui-header-…)` for a heading (docs/foundations/typography.md)';
  const rel = n != null && SPACING[n] ? `the relation \`${SPACING[n]}\` (\`Stack relation="${SPACING[n]}"\`, \`var(--bui-rel-${SPACING[n]})\`)` : null;
  const step = n != null && scale.spacing[n] != null ? `\`var(--bui-spacing-${scale.spacing[n]})\`` : null;
  return [rel, step].filter(Boolean).join(' or ') || 'a relation (`Stack relation="tight|item|related|group|section"`) or a step of the scale (`var(--bui-spacing-3)` is 12px, a step is a number of 4px)';
}

/** A selector that says which status it styles: an attribute or a word of the status in a class. */
const STATUS_NAMED = /\[data-status|\[aria-invalid|\[data-invalid|:invalid|:user-invalid|(success|warning|error|danger|invalid|valid|alert|status|positive|negative|done|complete|problem|fail)/i;
const COLOR = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(/i;
const NAMED_COLOR = /^(white|black|red|green|blue|gray|grey|yellow|orange|purple|pink|silver|navy|teal)$/i;
const SEMI = /^(500|600)$|font-weight-(medium|semibold)/;
const withoutVars = (v) => { let s = String(v); for (let prev; prev !== s;) { prev = s; s = s.replace(/var\([^()]*\)/g, ''); } return s; };
const isNegative = (v) => /^\s*-\s*(\d|\.|var\(|calc\()/.test(v) || /calc\(\s*-/.test(v) || /\*\s*-\s*1\b/.test(v) || /-\s*1\s*\*/.test(v);

/** The comments that keep a finding, by line: `lint-ok <id>: <why>` on the line of the finding or on the line above (the reason is not optional). */
function exceptions(text) {
  const byLine = new Map();
  text.split('\n').forEach((line, i) => {
    for (const m of line.matchAll(/lint-ok\s+([a-z-]+)\s*:\s*([^*\n]*?\S)\s*(?:\*\/|$|\}|-->)/g)) byLine.set(i + 1, [...(byLine.get(i + 1) || []), m[1]]);
  });
  return (line, id) => (byLine.get(line) || []).includes(id) || (byLine.get(line - 1) || []).includes(id);
}

// ---- JSX -----------------------------------------------------------------------------------------------------------------------------------------------------
const FIELDS = new Set(['TextInput', 'TextAreaInput', 'SelectInput', 'ComboboxInput', 'NumberInput', 'DateInput']);
const NATIVE = {
  button: 'Use `Button` (`IconButton` for an icon alone, `Token` for a toggle, `Link` for a navigation)',
  select: 'Use `SelectInput` (`SegmentedControl` or `RadioGroup` for a few options that fit)',
  textarea: 'Use `TextAreaInput`',
  dialog: 'Use `Dialog` (`AlertDialog` to confirm)',
};
const NATIVE_INPUT = { checkbox: 'Use `Checkbox` (`Switch` for a setting that applies at once)', radio: 'Use `RadioGroup`, or `SelectableCard` for a choice drawn as cards', range: 'Use `Slider`', search: 'Use `SearchInput`', number: 'Use `NumberInput`', date: 'Use `DateInput`' };
const BAD_LABELS = VAGUE_LABELS;   // the same words the audit finds on a rendered page
/** U11: a name that says the form is not right yet. */
const NOT_READY = /\b(is)?(in)?valid\b|\b(has)?(errors?|issues?|problems?)\b|\b(can|is)(not)?(submit|save|publish|send|continue|ready|complete|filled)\w*|\b(ready|filled|complete|empty|missing)\b|\.trim\(\)/i;
/** U17: a name that says work is in flight. */
const BUSY = /\b(is)?(loading|saving|pending|submitting|sending|busy|fetching|paying|processing)\b/i;
/** U8: how many options a control is for, [from, to, what to say]. */
const CHOICE = {
  SelectInput: [3, Infinity, 'a list that opens is for one of many'],
  ComboboxInput: [6, Infinity, 'a list that is filtered by typing is for a long list'],
  RadioGroup: [2, 7, 'radio buttons are for one of 2 to 7'],
  SegmentedControl: [2, 5, 'a segmented control is for 2 to 5 views'],
};
const STYLE_SPACING = /^(margin|padding)(Top|Right|Bottom|Left|Block|Inline|BlockStart|BlockEnd|InlineStart|InlineEnd)?$|^(gap|rowGap|columnGap)$/;
const STYLE_COLOR = /^(color|background|backgroundColor|borderColor|border(Top|Right|Bottom|Left)?Color|fill|stroke|outlineColor|boxShadow|border|outline)$/;

/**
 * The findings of a JSX file. `classes`, when it is given, is what tells a defined class from an unknown one: { has(name): boolean }.
 * Each finding: { id, rule, line, col, snippet, message }.
 */
export function lintJsx(file, text, { classes } = {}) {
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JSX);
  const kept = exceptions(text);
  const out = [];
  let ok = 0;
  const add = (node, id, what, hint) => {
    const { line, character } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
    if (kept(line + 1, id)) { ok += 1; return; }
    const snippet = node.getText(sf).replace(/\s+/g, ' ').slice(0, 120);
    out.push({ id, rule: LINT[id].rule, line: line + 1, col: character + 1, snippet, message: `${what}. ${hint || LINT[id].fix}` });
  };
  const literal = (node) => (node && (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) ? node.text : node && ts.isNumericLiteral(node) ? Number(node.text)
    : node && ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(node.operand) ? -Number(node.operand.text) : undefined);
  const attrsOf = (el) => Object.fromEntries(el.attributes.properties.filter(ts.isJsxAttribute).map((a) => [a.name.getText(sf), a]));
  const valueOf = (attr) => (!attr ? undefined : !attr.initializer ? true : ts.isStringLiteral(attr.initializer) ? attr.initializer.text : ts.isJsxExpression(attr.initializer) ? literal(attr.initializer.expression) : undefined);

  /** A style object: `style={{ … }}`, or a constant of the file that a `style` takes. */
  const style = (obj) => {
    for (const p of obj.properties) {
      if (!ts.isPropertyAssignment(p)) continue;
      const name = p.name.getText(sf).replace(/^['"]|['"]$/g, '');
      const v = literal(p.initializer);
      if (v === undefined) continue;
      const s = String(v);
      const bare = withoutVars(s);
      const sized = typeof v === 'number' ? v !== 0 : /\d(px|rem)\b/.test(bare);
      if (/^margin/.test(name) && (typeof v === 'number' ? v < 0 : isNegative(s))) add(p, 'negative-margin', `\`${name}: ${s}\` pulls a block with a negative margin`);
      else if (STYLE_SPACING.test(name) && sized) add(p, 'raw-size', `\`${name}: ${s}\` is a gap written by hand`, `Use ${sizeHint('spacing', v)}`);
      if (/Radius$/.test(name) && sized) add(p, 'raw-size', `\`${name}: ${s}\` is a radius written by hand`, `Use ${sizeHint('radius', v)}`);
      if (name === 'fontSize' && sized) add(p, 'raw-size', `\`${name}: ${s}\` is a font size written by hand`, `Use ${sizeHint('type', v)}`);
      if (name === 'fontWeight' && SEMI.test(s)) add(p, 'font-weight', `\`${name}: ${s}\` is a third weight`);
      if (STYLE_COLOR.test(name) && typeof v === 'string' && (COLOR.test(bare) || NAMED_COLOR.test(bare.trim()))) add(p, 'raw-color', `\`${name}: ${s}\` is a color written by hand`);
      if (/radius-custom-/.test(s)) add(p, 'custom-radius', `\`${name}: ${s}\` is a custom radius`);
    }
  };
  const styleConstants = new Map();   // the object constants of the file, by name
  const arrayConstants = new Map();   // the array constants of the file, by name: the options of a control are often one
  const choices = [];                 // [attribute, tag, expression of its options], judged when the whole file is read
  const usedAsStyle = new Set();

  /** The class names written in a `className`: whole words of its strings (a word that touches a `${}` is a part of a name, not a name). */
  const classNames = (node, into) => {
    const words = (s, cutStart, cutEnd) => { const w = s.split(/\s+/); if (cutStart && !/^\s/.test(s)) w.shift(); if (cutEnd && !/\s$/.test(s)) w.pop(); for (const x of w) if (x) into.push([x, node]); };
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) words(node.text, false, false);
    else if (ts.isTemplateExpression(node)) { words(node.head.text, false, true); node.templateSpans.forEach((sp) => { classNames(sp.expression, into); words(sp.literal.text, true, ts.isTemplateMiddle(sp.literal)); }); }
    else if (ts.isJsxExpression(node) || ts.isParenthesizedExpression(node)) { if (node.expression) classNames(node.expression, into); }
    else if (ts.isConditionalExpression(node)) { classNames(node.whenTrue, into); classNames(node.whenFalse, into); }
    else if (ts.isBinaryExpression(node) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.PlusToken].includes(node.operatorToken.kind)) {
      if (node.operatorToken.kind !== ts.SyntaxKind.AmpersandAmpersandToken) classNames(node.left, into);
      classNames(node.right, into);
    } else if (ts.isCallExpression(node) && /^(cx|clsx|classNames|cn)$/.test(node.expression.getText(sf))) node.arguments.forEach((a) => classNames(a, into));
    else if (ts.isArrayLiteralExpression(node)) node.elements.forEach((e) => classNames(e, into));
  };

  const visit = (node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && ts.isObjectLiteralExpression(node.initializer)) styleConstants.set(node.name.text, node.initializer);
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && ts.isArrayLiteralExpression(node.initializer)) arrayConstants.set(node.name.text, node.initializer);
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(sf);
      const attrs = attrsOf(node);
      if (CHOICE[tag] && attrs.options?.initializer && ts.isJsxExpression(attrs.options.initializer) && attrs.options.initializer.expression) choices.push([attrs.options, tag, attrs.options.initializer.expression]);
      if ((tag === 'Button' || tag === 'IconButton') && !attrs.loading && attrs.disabled?.initializer && ts.isJsxExpression(attrs.disabled.initializer) && BUSY.test(attrs.disabled.initializer.getText(sf))) add(attrs.disabled, 'busy-disabled', `\`${tag}\` is disabled while it works (${attrs.disabled.getText(sf)}) and shows nothing`);
      else if ((tag === 'Button' || tag === 'IconButton') && attrs.disabled?.initializer && ts.isJsxExpression(attrs.disabled.initializer) && NOT_READY.test(attrs.disabled.initializer.getText(sf))) add(attrs.disabled, 'disabled-until-valid', `\`${tag}\` is disabled until the form is right (${attrs.disabled.getText(sf)}) and does not say what is wrong`);
      if (tag === 'TextInput' && typeof valueOf(attrs.label) === 'string') {
        const want = /e-?mail|почт/i.test(valueOf(attrs.label)) ? 'email' : /\b(phone|mobile|telephone)\b|телефон/i.test(valueOf(attrs.label)) ? 'tel' : null;
        if (want && valueOf(attrs.type) !== want && !attrs.type?.initializer?.expression) add(attrs.label, 'field-type', `The field "${valueOf(attrs.label)}" is a plain text field`, `Give it \`type="${want}"\``);
      }
      if (/^(Card|ClickableCard|SelectableCard)$/.test(tag) && attrs.radius && valueOf(attrs.radius) !== 'fit') add(attrs.radius, 'fixed-radius', `\`${tag}\` has a corner of its own (${attrs.radius.getText(sf)}) whatever its size`);
      if (attrs.style?.initializer && ts.isJsxExpression(attrs.style.initializer) && attrs.style.initializer.expression) {
        const e = attrs.style.initializer.expression;
        if (ts.isObjectLiteralExpression(e)) style(e);
        else if (ts.isIdentifier(e)) usedAsStyle.add(e.text);
      }
      if (NATIVE[tag]) add(node.tagName, 'native-control', `\`<${tag}>\` is a control drawn by hand`, NATIVE[tag]);
      if (tag === 'input') {
        const type = valueOf(attrs.type);
        if (type !== 'hidden' && type !== 'file') add(node.tagName, 'native-control', `\`<input${typeof type === 'string' ? ` type="${type}"` : ''}>\` is a control drawn by hand`, NATIVE_INPUT[type] || 'Use `TextInput` (`SearchInput`, `NumberInput`, `DateInput`, `OtpInput` for their jobs)');
      }
      if (FIELDS.has(tag)) {
        const placement = valueOf(attrs.labelPlacement);
        if (attrs.label && attrs.placeholder && placement !== 'none') add(attrs.placeholder, 'placeholder-with-label', `\`${tag}\` has a label and a placeholder${placement === 'inline' ? ' (an inline label is drawn as the placeholder: the placeholder is not shown)' : ''}`);
        if (placement === 'none' && !attrs.placeholder) add(node.tagName, 'unlabelled-field', `\`${tag} labelPlacement="none"\` has no placeholder`);
        if (tag === 'TextInput' && valueOf(attrs.type) === 'password') add(attrs.type, 'password-field', '`TextInput type="password"` is a password made from a Text Input');
        if (tag === 'TextInput' && valueOf(attrs.type) === 'search') add(attrs.type, 'search-field', '`TextInput type="search"` is a search made from a Text Input');
      }
      if ((tag === 'Button' || tag === 'IconButton') && typeof valueOf(attrs.label) === 'string' && BAD_LABELS.has(valueOf(attrs.label).trim().toLowerCase())) add(attrs.label, 'button-label', `The label "${valueOf(attrs.label)}" does not say what the button does`);
      if (classes && attrs.className?.initializer) {
        const found = [];
        classNames(attrs.className.initializer, found);
        for (const [name, at] of found) if (!classes.has(name)) add(at, 'unknown-class', `The class \`${name}\` is not defined`);
      }
    }
    node.forEachChild(visit);
  };
  visit(sf);
  for (const name of usedAsStyle) if (styleConstants.has(name)) style(styleConstants.get(name));
  // U8: the number of options a control is given, where the source says it (an array written in place, or a constant of the file with no spread in it)
  for (const [attr, tag, expression] of choices) {
    const list = ts.isArrayLiteralExpression(expression) ? expression : ts.isIdentifier(expression) ? arrayConstants.get(expression.text) : null;
    if (!list || list.elements.some((e) => ts.isSpreadElement(e))) continue;
    const n = list.elements.length;
    const [min, max, say] = CHOICE[tag];
    if (n < min || n > max) add(attr, 'control-for-choice', `\`${tag}\` has ${n} option${n === 1 ? '' : 's'}: ${say}`);
  }
  return { findings: out, kept: ok };
}

// ---- CSS -----------------------------------------------------------------------------------------------------------------------------------------------------
/** What a selector styles: the last compound of each of its parts (`.a .b > .c, .d` styles `.c` and `.d`); what stands in brackets says when, not what. */
function subjects(selector) {
  let s = selector;
  for (let prev; prev !== s;) { prev = s; s = s.replace(/\([^()]*\)/g, ''); }
  return s.replace(/\[[^\]]*\]/g, '').split(',').map((part) => part.trim().split(/\s*[>+~]\s*|\s+/).pop() || '');
}
/** The findings of a stylesheet of a project (or of the templates). */
export function lintCss(file, text) {
  // the theme of a project: a stylesheet at its root (project/<id>/<id>.css), the one place where its colors are written as values
  const isTheme = /^project\/[^/]+\/[^/]+\.css$/.test(file);
  const kept = exceptions(text);
  const bare = text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));   // the comments out, the places kept
  const lineAt = (i) => bare.slice(0, i).split('\n').length;
  const out = [];
  let ok = 0;
  const add = (at, id, snippet, what, hint) => {
    const line = lineAt(at);
    if (kept(line, id)) { ok += 1; return; }
    out.push({ id, rule: LINT[id].rule, line, col: 1, snippet: snippet.replace(/\s+/g, ' ').trim().slice(0, 120), message: `${what}. ${hint || LINT[id].fix}` });
  };
  const pointers = [];   // [class, place, rule]: what the stylesheet makes pressable with a class of its own
  for (const m of bare.matchAll(/([^{};]+)\{([^{}]*)\}/g)) {
    const selector = m[1].trim();
    const selectorAt = m.index + m[1].length - m[1].trimStart().length;
    const system = [...new Set(subjects(selector).flatMap((sub) => [...sub.matchAll(/\.bui-[a-z0-9-_]+/g)].map((x) => x[0])))];
    if (system.length && !selector.startsWith('@')) add(selectorAt, 'system-override', selector, `\`${selector.replace(/\s+/g, ' ')}\` restyles ${system.map((x) => `\`${x}\``).join(', ')} of the system`);
    const bodyAt = m.index + m[1].length + 1;
    for (const d of m[2].matchAll(/([\w-]+)\s*:\s*([^;]+)/g)) {
      const [prop, value] = [d[1], d[2].trim()];
      const at = bodyAt + d.index;
      const where = `${selector.replace(/\s+/g, ' ')} { ${prop}: ${value} }`;
      const rest = withoutVars(value);
      if (/^--bui-(text|header)-(xs|sm|base|lg|xl|\dxl)(--line-height)?$/.test(prop)) add(at, 'own-scale', where, `\`${prop}: ${value}\` redefines the type scale of the system`);
      if (prop.startsWith('--') && !prop.startsWith('--bui-') && /var\(--bui-[a-z-]*(success|warning|error|critical)[a-z-]*\)/.test(value) && !STATUS_NAMED.test(prop) && !STATUS_NAMED.test(selector)) add(at, 'status-color', where, `\`${prop}: ${value}\` gives the color of a status another name`, 'A variable that takes the color of a status says the status in its name (`--x-error-line`), and is used only for that status. For a series of a chart take `var(--bui-chart-1)` to `-6`; for a quiet highlight a neutral (`var(--bui-background-secondary)`) or the tint of the accent (`var(--bui-extensions-background-light-accent)`)');
      if (prop.startsWith('--')) {
        // the value of a custom property is the definition of a token of the project: its colors are written in the theme of the project (the stylesheet at its root), nowhere else
        if (!isTheme && !prop.startsWith('--bui-') && (COLOR.test(rest) || NAMED_COLOR.test(rest.trim()))) add(at, 'raw-color', where, `\`${prop}: ${value}\` is a color written by hand in a variable of a page`, 'A color of the product is defined once, in its theme (the stylesheet at the root of the project); a page takes it from there or from a token of the system. The colors of the series of a chart are `var(--bui-chart-1)` to `var(--bui-chart-6)`');
        continue;
      }
      if (/var\(--bui-[a-z-]*(success|warning|error)[a-z-]*\)/.test(value) && !STATUS_NAMED.test(selector) && !/^(\d+%|from|to)\b/.test(selector)) add(at, 'status-color', where, `\`${prop}: ${value}\` is the color of a status where the selector names no status`);
      if (/^(transition|animation)(-duration)?$/.test(prop) && /(?<![\w.-])(?!0m?s\b)\d*\.?\d+m?s\b/.test(rest)) add(at, 'raw-motion', where, `\`${prop}: ${value}\` has a time written by hand`);
      if (/^animation(-iteration-count)?$/.test(prop) && /\binfinite\b/.test(value)) add(at, 'endless-motion', where, `\`${prop}: ${value}\` never ends`);
      if (/^(transition|animation)-delay$/.test(prop) && !/^0m?s?$/.test(value)) add(at, 'delayed-feedback', where, `\`${prop}: ${value}\` makes a person wait`);
      if (prop === 'cursor' && value === 'pointer') for (const sub of subjects(selector)) { const cls = (sub.match(/^\.([\w-]+)$/) || [])[1]; if (cls && !cls.startsWith('bui-')) pointers.push([cls, at, where]); }
      if (/!important/.test(value)) add(at, 'important', where, `\`${prop}: ${value}\` forces its way`);
      if ((prop === 'outline' && /^(none|0(px)?)\b/.test(value)) || (prop === 'outline-width' && /^0(px)?$/.test(value)) || (prop === 'outline-style' && value === 'none')) add(at, 'no-outline', where, `\`${prop}: ${value}\` takes the focus ring away`);
      if (/radius-custom-/.test(value)) add(at, 'custom-radius', where, `\`${prop}: ${value}\` is a custom radius`);
      if (/^margin/.test(prop) && value.split(/\s+(?![^()]*\))/).some((part) => isNegative(part))) { add(at, 'negative-margin', where, `\`${prop}: ${value}\` pulls a block with a negative margin`); continue; }
      const sized = /(?<![\w.-])\d*\.?\d+(px|rem)\b/.test(rest) && !/^(0(px)?\s*)+$/.test(rest.trim());
      if (/^(margin|padding|gap|row-gap|column-gap)/.test(prop) && sized) add(at, 'raw-size', where, `\`${prop}: ${value}\` is a gap written by hand`, `Use ${sizeHint('spacing', value)}`);
      if (/radius/.test(prop) && sized) add(at, 'raw-size', where, `\`${prop}: ${value}\` is a radius written by hand`, `Use ${sizeHint('radius', value)}`);
      if (prop === 'font-size' && sized) add(at, 'raw-size', where, `\`${prop}: ${value}\` is a font size written by hand`, `Use ${sizeHint('type', value)}`);
      if (prop === 'font-weight' && SEMI.test(value)) add(at, 'font-weight', where, `\`${prop}: ${value}\` is a third weight`);
      if (/^(color|background|background-color|border|border-[a-z-]*color|border-(top|right|bottom|left)|outline|outline-color|fill|stroke|box-shadow|text-shadow|caret-color)$/.test(prop)
        && (COLOR.test(rest) || rest.trim().split(/\s+/).some((w) => NAMED_COLOR.test(w)))) add(at, 'raw-color', where, `\`${prop}: ${value}\` is a color written by hand`);
    }
  }
  // D2.2: a class that is made pressable answers to the pointer and to the keyboard somewhere in the stylesheet
  const answers = (cls, state) => new RegExp(`\\.${cls}(?![\\w-])[^,{]*:${state}|:${state}[^,{]*\\.${cls}(?![\\w-])`).test(bare);
  for (const [cls, at, where] of pointers) {
    const missing = ['hover', 'focus-visible'].filter((s) => !answers(cls, s));
    if (missing.length) add(at, 'no-states', where, `\`.${cls}\` is pressable and has no \`:${missing.join('` and no `:')}\` style`);
  }
  return { findings: out, kept: ok };
}

// ---- what is linted --------------------------------------------------------------------------------------------------------------------------------------------
const walk = (dir, keep, skip = /^(node_modules|tests|tools|fonts|assets|icons)$/) => {
  const out = [];
  const go = (d) => { for (const e of readdirSync(join(root, d), { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) { if (!skip.test(e.name)) go(p); } else if (keep(p)) out.push(p); } };
  if (existsSync(join(root, dir))) go(dir);
  return out.sort();
};
const read = (f) => readFileSync(join(root, f), 'utf8');
const SYSTEM_CSS = ['tokens.css', 'src/components.css'];
/** The classes a scope may use: the ones its stylesheets and the ones of the system define, and the ones its scripts look for (a hook of a check or of a query has no style). */
function classesOf(cssFiles, scriptFiles) {
  const names = new Set();
  for (const f of cssFiles) for (const m of read(f).replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) names.add(m[1]);
  for (const f of scriptFiles) for (const m of read(f).matchAll(/['"`\s(,>+~:]\.(-?[_a-zA-Z][\w-]*)/g)) names.add(m[1]);
  return names;
}
/**
 * The scopes of the lint: each project (its pages, its components, its CSS) and the templates of the system. A scope has its own baseline beside its code.
 * { name, dir, jsx: [...], css: [...], classes, baseline }
 */
export function scopes() {
  const isSource = (p) => p.endsWith('.jsx');
  const all = [];
  for (const p of projects()) {
    const css = walk(p.dir, (f) => f.endsWith('.css'));
    const scripts = walk(p.dir, (f) => /\.(jsx|mjs)$/.test(f) || (f.endsWith('.js') && !existsSync(join(root, `${f}x`))), /^(node_modules|fonts|assets)$/);
    all.push({ name: p.id, dir: p.dir, jsx: walk(p.dir, isSource), css, classes: classesOf([...SYSTEM_CSS, ...css], scripts), baseline: `${p.dir}/lint-baseline.json` });
  }
  const tpl = 'src/templates';
  const css = [...walk(tpl, (f) => f.endsWith('.css')), ...walk('site', (f) => f.endsWith('.css'))];
  all.push({ name: 'templates', dir: tpl, jsx: walk(tpl, isSource), css: walk(tpl, (f) => f.endsWith('.css')), classes: classesOf([...SYSTEM_CSS, ...css], [...walk(tpl, isSource), ...walk('tools', (f) => f.endsWith('.mjs'), /^$/)]), baseline: `${tpl}/lint-baseline.json` });
  return all;
}
/** The key of a finding in a baseline: the file inside its scope, the finding and its text (a line number would move with every edit). */
export const keyOf = (scope, file, f) => `${file.slice(scope.dir.length + 1)}\t${f.id}\t${f.snippet}`;
/** Lints a scope: every finding, with its file. */
export function lintScope(scope, only) {
  const findings = [];
  let kept = 0;
  const take = (file, r) => { kept += r.kept; for (const f of r.findings) findings.push({ file, ...f, key: keyOf(scope, file, f) }); };
  for (const f of scope.jsx) if (!only || only.has(f)) take(f, lintJsx(f, read(f), { classes: scope.classes }));
  for (const f of scope.css) if (!only || only.has(f)) take(f, lintCss(f, read(f)));
  return { findings, kept };
}
/** Splits the findings by a baseline (a list of keys, one for each known finding): the new ones, the known ones, and the keys of the baseline that are fixed. */
export function againstBaseline(findings, known) {
  const left = new Map();
  for (const k of known) left.set(k, (left.get(k) || 0) + 1);
  const fresh = [];
  const old = [];
  for (const f of findings) { const n = left.get(f.key) || 0; if (n > 0) { left.set(f.key, n - 1); old.push(f); } else fresh.push(f); }
  const fixed = [...left].flatMap(([k, n]) => Array(n).fill(k));
  return { fresh, old, fixed };
}
export const readBaseline = (scope) => (existsSync(join(root, scope.baseline)) ? JSON.parse(read(scope.baseline)).known || [] : []);
