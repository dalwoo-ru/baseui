// The name matching of the icon sets: the words of a name decide, in any order, and a weak match is not taken.
import { describe, expect, test } from 'vitest';
import { words, wordScore, score, nearest, MIN_SCORE } from '../src/icon-match.js';

describe('the words of an icon name', () => {
  test('cut at capitals, digits, dashes and underscores; numbers, sizes and styles dropped', () => {
    expect(words('ShoppingCart01')).toEqual(['shopping', 'cart']);
    expect(words('shopping-cart')).toEqual(['shopping', 'cart']);
    expect(words('shopping_cart')).toEqual(['shopping', 'cart']);
    expect(words('SearchLg')).toEqual(['search']);
    expect(words('Home01Icon')).toEqual(['home']);
    expect(words('InfoCircle')).toEqual(['info', 'circle']);
  });
});

describe('matching', () => {
  const lucide = ['house', 'home', 'star', 'stars', 'triangle-alert', 'x', 'search', 'search-x', 'shopping-cart', 'shopping-cart-x', 'settings'];
  test('the same words match in any order', () => {
    expect(score(words('AlertTriangle'), words('triangle-alert'))).toBe(1);
    expect(nearest('AlertTriangle', lucide)[0].name).toBe('triangle-alert');
  });
  test('the plainest name wins over one with more words', () => {
    expect(nearest('SearchLg', lucide)[0]).toEqual({ name: 'search', score: 1 });
    expect(nearest('ShoppingCart01', lucide)[0].name).toBe('shopping-cart');
    expect(nearest('Star01', lucide)[0].name).toBe('star');
  });
  test('a word that begins another, or is a few letters off, counts less', () => {
    expect(wordScore('setting', 'settings')).toBeGreaterThan(0.6);
    expect(wordScore('search', 'searching')).toBe(0.85);
    expect(wordScore('home', 'dome')).toBeLessThan(MIN_SCORE);   // a near word is not enough alone
  });
  test('a name with no near name is below the minimum: the Icon keeps the Base icon', () => {
    const [best] = nearest('ChevronDown', ['download', 'upload', 'arrow-up']);
    expect(best.score).toBeLessThan(MIN_SCORE);
  });
  test('a name with half of its words matches above the minimum', () => {
    expect(nearest('XClose', ['x', 'file-x'])[0].score).toBeGreaterThanOrEqual(MIN_SCORE);
  });
});
