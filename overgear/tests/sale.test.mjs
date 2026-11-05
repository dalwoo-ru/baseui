import { describe, expect, test } from 'vitest';
import { OFFERS, saleOf, wasPrice, offerOf } from '../example/data.js';

describe('the sale (the simulation of the discounts of the offers with the tag "Sale")', () => {
  test('only an offer with the tag Sale has one, and its percent is the same every time', () => {
    const sale = OFFERS.filter((o) => o.badge === 'Sale');
    expect(sale.length).toBeGreaterThan(2);
    for (const o of sale) { expect([10, 15, 20, 25]).toContain(saleOf(o).percent); expect(saleOf(o)).toEqual(saleOf(offerOf(o.id))); }
    for (const o of OFFERS.filter((x) => x.badge !== 'Sale')) expect(saleOf(o)).toBeNull();
    expect(saleOf(undefined)).toBeNull();
  });
  test('the price before the sale is bigger by the percent: the price is 100 - percent of it', () => {
    expect(wasPrice(80, 20)).toBe(100);
    expect(wasPrice(15, 20)).toBe(18.75);
    for (const o of OFFERS.filter((x) => x.badge === 'Sale')) {
      const { percent } = saleOf(o);
      expect(wasPrice(o.price, percent) * (1 - percent / 100)).toBeCloseTo(o.price, 1);
    }
  });
});
