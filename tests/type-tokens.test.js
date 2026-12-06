// The type tokens are sizes and weights (text-xs ... text-2xl, header-xs ... header-3xl, font-weight-*), and a style is made of them where it is used. The old composite tokens
// (`typography-text-14-regular`, `typography-header-32`) and the paragraph spacing are gone and may not come back: a source guard.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, test } from 'vitest';

const walk = (dir, out = []) => {
  for (const f of readdirSync(dir)) {
    if (['node_modules', '.git', 'vendor', 'docs', 'r', 'types'].includes(f)) continue;
    const p = `${dir}/${f}`;
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(css|jsx|mjs|html)$/.test(f) || (f.endsWith('.js') && !readdirSync(dir).includes(`${f}x`))) out.push(p);
  }
  return out;
};
const sources = walk('.').filter((p) => !p.includes('/tests/') && !p.endsWith('CHANGELOG.md'));
const tokens = readFileSync('tokens.css', 'utf8');
const names = (re) => [...tokens.matchAll(re)].map((m) => m[1]);

describe('type tokens', () => {
  test('every size has its line height, and the headers are xs to 3xl', () => {
    const sizes = names(/--bui-((?:text|header)-[a-z0-9]+):\s/g);
    expect(sizes.filter((n) => !tokens.includes(`--bui-${n}--line-height:`))).toEqual([]);
    // the names of the scale, each once: the setting `data-text-base="14"` gives some of them another value and adds no name
    const once = (list) => [...new Set(list)];
    expect(once(names(/--bui-header-([a-z0-9]+):\s/g))).toEqual(['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl']);
    expect(once(names(/--bui-text-([a-z0-9]+):\s/g))).toEqual(['xs', 'sm', 'base', 'xl', '2xl']);
    const dense = tokens.match(/\[data-text-base="14"\] \{([^}]*)\}/)[1];
    expect([...dense.matchAll(/--bui-(text-base|header-lg):\s*(\d+)px/g)].map((m) => `${m[1]} ${m[2]}`)).toEqual(['text-base 14', 'header-lg 28']);
  });
  test('the composite tokens and the paragraph spacing do not exist, and nothing uses them', () => {
    expect(tokens).not.toMatch(/--bui-typography-(text|header|paragraph)-/);
    const used = sources.filter((p) => /--bui-typography-(text|header|paragraph)-/.test(readFileSync(p, 'utf8')));
    expect(used).toEqual([]);
  });
  test('the Tailwind preset has the sizes, the header sizes and the heading font, and no type utilities', () => {
    const css = readFileSync('tailwind.css', 'utf8');
    expect(css).toMatch(/--text-header-lg: var\(--bui-header-lg\)/);
    expect(css).toMatch(/--font-heading:/);
    expect(css).not.toMatch(/@utility (type|paragraphs)-/);
  });
});
