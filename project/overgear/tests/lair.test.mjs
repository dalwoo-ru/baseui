// The price of the Onyxia's Lair page (example/lair-core.js): the totals read from the live page in Chrome on 2026-10-28, and the rules the page relies on.
import { describe, expect, test } from 'vitest';
import { DEFAULTS, GROUPS, EXTRAS, HEAD, METHOD, quote, normalize, optionDelta, round, usd, deltaLabel, eta, journeyItems, routeLine } from '../example/lair-core.js';

const cfg = (patch) => ({ ...DEFAULTS, ...patch });
const LIVE = [
  [{}, 377.99], [{ head: 'required' }, 488.37], [{ method: 'remote' }, 396.88], [{ head: 'required', method: 'remote' }, 512.79],
  [{ method: 'self-play' }, 377.99], [{ extras: ['attunement'] }, 443.76], [{ extras: ['attunement', 'stream'] }, 454.91],
  [{ head: 'required', method: 'remote', extras: ['attunement'] }, 581.85], [{ region: 'us' }, 439],
  [{ region: 'us', head: 'required', method: 'remote', extras: ['attunement'] }, 637.34], [{ region: 'us', extras: ['attunement', 'stream'] }, 516.99],
  [{ region: 'us', head: 'required', method: 'remote' }, 565.95],
];

describe('the price of the Onyxia’s Lair run', () => {
  test.each(LIVE)('%j costs %d, and the lines add up to it', (patch, total) => {
    const q = quote(cfg(patch));
    expect(q.total).toBe(total);
    expect(round(q.lines.reduce((s, l) => s + l.amount, 0))).toBe(total);
  });
  test('the run takes 7 days, 6 hours more with the attunement', () => {
    expect(quote(cfg({})).etaHours).toBe(168);
    expect(quote(cfg({ extras: ['attunement'] })).etaHours).toBe(174);
    expect(eta(174)).toBe('7 days 6 hours');
  });
  test('the price shown at an option is the change of the total', () => {
    expect(optionDelta(cfg({}), HEAD, 'required')).toBe(110.38);
    expect(optionDelta(cfg({}), EXTRAS, 'attunement')).toBe(65.77);
    expect(optionDelta(cfg({}), EXTRAS, 'stream')).toBe(11.15);
    expect(optionDelta(cfg({}), METHOD, 'remote')).toBe(18.89);
    expect(optionDelta(cfg({ region: 'us' }), HEAD, 'required')).toBe(100);
  });
  test('the live stream is for the piloted run only: another method drops it and keeps the attunement', () => {
    const { config, removed } = normalize(cfg({ method: 'self-play', extras: ['attunement', 'stream'] }));
    expect(config.extras).toEqual(['attunement']);
    expect(removed).toEqual([{ group: 'extras', value: 'stream' }]);
  });
  test('the defaults follow the buyer study: no paid extra is chosen', () => {
    expect(DEFAULTS).toEqual({ region: 'eu', method: 'piloted', head: 'not-required', extras: [] });
    expect(GROUPS.map((g) => g.id)).toEqual(['region', 'method', 'head', 'extras']);
  });
  test('the money is written with its cents and its thousands', () => {
    expect(usd(2065.17)).toBe('$2,065.17');
    expect(usd(18, true)).toBe('$18');
    expect(deltaLabel(110.38)).toBe('+$110.38');
    expect(deltaLabel(0)).toBe('No extra cost');
  });
});

describe('how it works', () => {
  const step = (title) => ({ title, text: '', art: '' });
  test('the steps are numbered and the result is last, gold when it is sure', () => {
    const items = journeyItems([step('a'), step('b')], { title: 'c', text: '', art: '' });
    expect(items.map((i) => i.n)).toEqual([1, 2, 3]);
    expect(items.at(-1)).toMatchObject({ result: true, tone: 'gold' });
    expect(journeyItems([step('a'), step('b')], { title: 'c', text: '', art: '', chance: true }).at(-1).tone).toBe('chance');
  });
  test('the route has a waypoint for every item, low and high by turns', () => {
    const { points } = routeLine(3, 112, 64);
    expect(points.map((p) => p.y)).toEqual([176, 112, 176]);
    expect(points.map((p) => p.x)).toEqual([1000 / 6, 500, 5000 / 6]);
  });
});
