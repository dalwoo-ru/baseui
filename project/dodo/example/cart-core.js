// The cart as pure functions, so they are tested without a browser. A line is { key, id, name, price, qty, img, note }.

/** The sizes of a pizza, in cm, and what each costs against the smallest: the menu says "from" the price of the 25 cm one. */
export const SIZES = [{ value: '25', label: '25 см', k: 1 }, { value: '30', label: '30 см', k: 1.35 }, { value: '35', label: '35 см', k: 1.7 }];
export const DOUGHS = [{ value: 'traditional', label: 'Традиционное' }, { value: 'thin', label: 'Тонкое' }];

/** The price of a product in a size, rounded to 10 rubles as a menu does (a product that is not a pizza has one price). */
export const priceOf = (product, size = '25') => {
  if (product.price == null) return null;
  if (product.kind !== 'pizza') return product.price;
  const k = (SIZES.find((s) => s.value === size) || SIZES[0]).k;
  return Math.round((product.price * k) / 10) * 10;
};

/** The line of the cart for a product with its choices; the same choices are the same line. */
export const lineOf = (product, { size = '25', dough = 'traditional' } = {}, qty = 1) => {
  const pizza = product.kind === 'pizza';
  const note = pizza ? `${size} см, ${dough === 'thin' ? 'тонкое тесто' : 'традиционное тесто'}` : '';
  return { key: `${product.id}:${pizza ? `${size}:${dough}` : ''}`, id: product.id, name: product.name, price: priceOf(product, size), qty, img: product.img, note };
};

export const add = (cart, line) => (cart.some((l) => l.key === line.key) ? cart.map((l) => (l.key === line.key ? { ...l, qty: l.qty + line.qty } : l)) : [...cart, line]);
export const setQty = (cart, key, qty) => (qty < 1 ? cart.filter((l) => l.key !== key) : cart.map((l) => (l.key === key ? { ...l, qty } : l)));
export const count = (cart) => cart.reduce((n, l) => n + l.qty, 0);
export const total = (cart) => cart.reduce((n, l) => n + (l.price || 0) * l.qty, 0);
