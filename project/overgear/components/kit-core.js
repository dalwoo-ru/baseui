// The logic of the kit components of Overgear (no React): quantity tiers, the countdown and a range of two numbers. The components draw it, the tests hold it.

/** @typedef {{ quantity: number, rate: number }} Tier */

/** The discount (percent) a quantity earns: the rate of the highest tier it reaches, 0 below the first. @param {number} quantity @param {Tier[]} [tiers] */
export function discountFor(quantity, tiers = []) {
  let rate = 0;
  for (const t of tiers) if (quantity >= t.quantity && t.rate > rate) rate = t.rate;
  return rate;
}

/** The next tier above the quantity, or null at the top. @param {number} quantity @param {Tier[]} [tiers] */
export function nextTier(quantity, tiers = []) {
  const above = tiers.filter((t) => t.quantity > quantity).sort((a, b) => a.quantity - b.quantity);
  return above[0] || null;
}

/** The price of a quantity after its tier discount, rounded to cents. @param {number} unit @param {number} quantity @param {Tier[]} [tiers] */
export const priceOf = (unit, quantity, tiers = []) => Math.round(unit * quantity * (100 - discountFor(quantity, tiers))) / 100;

/** A quantity kept in [min, max] and on the step. @param {number} value @param {number} min @param {number} max @param {number} [step] */
export function clampQuantity(value, min, max, step = 1) {
  const n = Number.isFinite(value) ? value : min;
  const stepped = Math.round(n / step) * step;
  return Math.min(max, Math.max(min, stepped));
}

/** The time left to a moment as days, hours, minutes, seconds (zeros when it has passed). @param {number} ms */
export function countdown(ms) {
  const left = Math.max(0, Math.floor(ms / 1000));
  return { days: Math.floor(left / 86400), hours: Math.floor(left / 3600) % 24, minutes: Math.floor(left / 60) % 60, seconds: left % 60 };
}

/** "3h 45m", "2d 4h", "12m 05s": the two biggest units that are not zero. @param {number} ms */
export function countdownText(ms) {
  const { days, hours, minutes, seconds } = countdown(ms);
  if (days) return `${days}d ${hours}h`;
  if (hours) return `${hours}h ${String(minutes).padStart(2, '0')}m`;
  return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}

/** A pair kept ordered and in bounds: the lower thumb never passes the upper. @param {[number, number]} pair @param {number} min @param {number} max @returns {[number, number]} */
export function normalizeRange([a, b], min, max) {
  const lo = Math.min(max, Math.max(min, Math.min(a, b)));
  const hi = Math.min(max, Math.max(min, Math.max(a, b)));
  return [lo, hi];
}
