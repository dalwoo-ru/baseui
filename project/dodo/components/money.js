/** A price in rubles as the site writes it: `1 495 ₽` (narrow no-break spaces between the thousands, a no-break space before the sign). */
export const money = (n) => (n == null ? '' : `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₽`);
