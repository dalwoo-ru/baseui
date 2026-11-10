// One way to write a number for a person: `format` is the options of Intl.NumberFormat (a currency, a percent, a unit, the digits), `locale` the language (the one of the browser by default).
// The Number Input, the Slider and the Progress Bar take the same two props, as the number components of Base UI do.
const cache = new Map();

/** The number as text: `formatNumber(1234.5, { style: 'currency', currency: 'USD' })` is "$1,234.50". Without `format` it is the number as it is. */
export function formatNumber(value, format, locale) {
  if (value == null || value === '' || Number.isNaN(Number(value))) return '';
  if (!format && !locale) return String(value);
  const key = `${locale || ''}|${JSON.stringify(format || {})}`;
  if (!cache.has(key)) cache.set(key, new Intl.NumberFormat(locale, format));
  return cache.get(key).format(Number(value));
}

export const FORMAT_DOC = ['Intl.NumberFormatOptions', null, 'How the number is written for a person: the options of `Intl.NumberFormat` (`{ style: "currency", currency: "USD" }`, `{ style: "percent" }`, `{ style: "unit", unit: "kilogram" }`)'];
export const LOCALE_DOC = ['Intl.LocalesArgument', 'the locale of the browser', 'The locale of the number format'];
