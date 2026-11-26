import { describe, it, expect } from 'vitest';
import { discountFor, nextTier, priceOf, clampQuantity, countdown, countdownText, normalizeRange } from '../components/kit-core.js';

const TIERS = [{ quantity: 100, rate: 5 }, { quantity: 500, rate: 10 }, { quantity: 1000, rate: 15 }];

describe('quantity tiers', () => {
  it('gives the rate of the highest tier reached, 0 below the first', () => {
    expect(discountFor(99, TIERS)).toBe(0);
    expect(discountFor(100, TIERS)).toBe(5);
    expect(discountFor(750, TIERS)).toBe(10);
    expect(discountFor(5000, TIERS)).toBe(15);
    expect(discountFor(10)).toBe(0);
  });
  it('names the next tier, null at the top', () => {
    expect(nextTier(50, TIERS)).toEqual({ quantity: 100, rate: 5 });
    expect(nextTier(100, TIERS)).toEqual({ quantity: 500, rate: 10 });
    expect(nextTier(1000, TIERS)).toBeNull();
  });
  it('prices a quantity after the discount, in cents', () => {
    expect(priceOf(1.8, 500, TIERS)).toBe(810);
    expect(priceOf(1.8, 10, TIERS)).toBe(18);
  });
  it('keeps a quantity in bounds and on the step', () => {
    expect(clampQuantity(5, 10, 500, 10)).toBe(10);
    expect(clampQuantity(504, 10, 500, 10)).toBe(500);
    expect(clampQuantity(NaN, 10, 500, 10)).toBe(10);
    expect(clampQuantity(37, 1, 2000)).toBe(37);
  });
});

describe('countdown', () => {
  it('splits a span into units and never goes below zero', () => {
    expect(countdown(3 * 3600_000 + 45 * 60_000 + 7000)).toEqual({ days: 0, hours: 3, minutes: 45, seconds: 7 });
    expect(countdown(-5)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
  it('writes the two biggest units', () => {
    expect(countdownText(2 * 86400_000 + 4 * 3600_000)).toBe('2d 4h');
    expect(countdownText(3 * 3600_000 + 5 * 60_000)).toBe('3h 05m');
    expect(countdownText(12 * 60_000 + 5000)).toBe('12m 05s');
  });
});

describe('range', () => {
  it('orders the pair and keeps it in bounds', () => {
    expect(normalizeRange([40, 10], 1, 60)).toEqual([10, 40]);
    expect(normalizeRange([-5, 99], 1, 60)).toEqual([1, 60]);
  });
});
