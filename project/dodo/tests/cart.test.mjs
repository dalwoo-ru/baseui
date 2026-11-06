// The cart and the menu as data: what the pure functions of the cart promise, and what the menu data keeps promising to the pages.
import { describe, expect, test } from 'vitest';
import { SIZES, priceOf, lineOf, add, setQty, count, total } from '../example/cart-core.js';
import { MENU, PRODUCTS, imageOf } from '../example/menu-data.js';
import { money } from '../components/money.js';

describe('the cart', () => {
  const pizza = { id: 'p', kind: 'pizza', name: 'Пепперони', price: 339, img: 'a'.repeat(32) };
  const drink = { id: 'd', kind: 'drink', name: 'Кола', price: 149 };
  test('a size costs more, rounded to ten rubles, and a drink has one price', () => {
    expect(priceOf(pizza, '25')).toBe(340);
    expect(priceOf(pizza, '35')).toBeGreaterThan(priceOf(pizza, '30'));
    expect(priceOf(pizza, '30') % 10).toBe(0);
    expect(priceOf(drink, '35')).toBe(149);
    expect(SIZES.map((s) => s.value)).toEqual(['25', '30', '35']);
  });
  test('the same choices are one line, other choices are another', () => {
    let cart = add([], lineOf(pizza, { size: '30', dough: 'thin' }));
    cart = add(cart, lineOf(pizza, { size: '30', dough: 'thin' }));
    cart = add(cart, lineOf(pizza, { size: '25', dough: 'thin' }));
    expect(cart.map((l) => l.qty)).toEqual([2, 1]);
    expect(count(cart)).toBe(3);
    expect(total(cart)).toBe(priceOf(pizza, '30') * 2 + priceOf(pizza, '25'));
  });
  test('a quantity below one removes the line', () => {
    const cart = add([], lineOf(drink));
    expect(setQty(cart, cart[0].key, 0)).toEqual([]);
    expect(setQty(cart, cart[0].key, 3)[0].qty).toBe(3);
  });
  test('a price is written with the sign and the spaces of the site', () => {
    expect(money(389)).toBe('389 ₽');
    expect(money(1495)).toBe('1 495 ₽');
    expect(money(null)).toBe('');
  });
});

describe('the menu data', () => {
  test('every section has products, every product has an id, a name and a price that is a number or nothing', () => {
    expect(MENU.length).toBeGreaterThanOrEqual(10);
    for (const s of MENU) {
      expect([s.title, s.items.length > 0]).toEqual([s.title, true]);
      for (const p of s.items) {
        expect([p.id, typeof p.name, p.name.length > 0]).toEqual([p.id, 'string', true]);
        expect([p.name, p.price == null || Number.isFinite(p.price)]).toEqual([p.name, true]);
      }
    }
    expect(PRODUCTS.size).toBeGreaterThan(100);
  });
  test('the pictures are ids of the CDN, never files of this repository', () => {
    for (const p of PRODUCTS.values()) if (p.img) expect([p.name, /^[0-9a-f]{32}$/.test(p.img)]).toEqual([p.name, true]);
    expect(imageOf('abc')).toMatch(/^https:\/\/media\.dodostatic\.net\/image\/r:584x584\/abc\.webp$/);
    expect(imageOf(undefined)).toBeUndefined();
  });
});
