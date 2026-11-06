import { describe, expect, test } from 'vitest';
import { coinsLimit } from '../example/wallet-core.js';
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

describe('coinsLimit', () => {
  test('pays up to 15% of the lines without a sale, never more than the coins', () => {
    expect(coinsLimit([{ amount: 100 }, { amount: 50, sale: true }], { coins: 40 })).toBe(15);
    expect(coinsLimit([{ amount: 100 }], { coins: 3.2 })).toBe(3.2);
  });
  test('is nothing with a promo code, with sale lines only, or with no coins', () => {
    expect(coinsLimit([{ amount: 100 }], { coins: 40, promo: true })).toBe(0);
    expect(coinsLimit([{ amount: 100, sale: true }], { coins: 40 })).toBe(0);
    expect(coinsLimit([{ amount: 100 }], { coins: 0 })).toBe(0);
  });
});
