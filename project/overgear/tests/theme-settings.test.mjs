// The Theme page of the showcase shows what the theme of Overgear has: every setting of START is a row of the page, a value the product fixes, or left to the documentation site;
// the page takes its options from the code (SHAPE_OPTIONS, MOTION_OPTIONS, BRAND_OPTIONS), not from a list of its own.
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { START, SHOWN, FIXED, UNUSED } from '../theme.js';

const page = readFileSync('project/overgear/showcase/theme-page.jsx', 'utf8');

describe('the Theme page of the showcase', () => {
  test('every setting of START has a place, and no place is for a setting that is gone', () => {
    const placed = [...SHOWN, ...Object.keys(FIXED), ...UNUSED].sort();
    expect(placed).toEqual(Object.keys(START).sort());
  });
  test('the page sets every setting it shows', () => {
    for (const key of SHOWN) expect([key, new RegExp(`set\\(\\{ ${key}\\b|set\\(\\{ ${key} \\}|\\{ ${key} \\}\\)|\\(${key}\\) => set|\\b${key}: Number`).test(page) || page.includes(`theme.${key}`)]).toEqual([key, true]);
  });
  test('the options of the page are the options of the code', () => {
    for (const name of ['SHAPE_OPTIONS', 'MOTION_OPTIONS', 'BRAND_OPTIONS']) expect([name, page.includes(name)]).toEqual([name, true]);
    expect(page).not.toMatch(/'circle'|'pill'/);
  });
});
