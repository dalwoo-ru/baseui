// The model of the product (example/core.js): the score, the unrated state, the topics of the requests, their groups and the decisions about a hypothesis.
import { describe, expect, test } from 'vitest';
import { scoreAll, rank, days, daysOf, daysName, UNRATED, DEFAULTS, valueName, confidenceName, isUnrated, similarTo, categorize, suggestions, groupRequests, VERDICTS, VERDICT_OPTIONS } from '../example/core.js';
import { EMOJIS, TOPICS } from '../example/core.js';
import { HYPOTHESES, REQUESTS, VERDICTS_SEED, SPRINTS, PLAN_SEED, ACTIVITY_SEED, USERS } from '../example/data.js';

const scores = scoreAll(HYPOTHESES, DEFAULTS);

describe('the score', () => {
  test('the demand is the share of the largest number of requests', () => {
    expect(scores.autosave.demand).toBe(100);
    expect(scores.pdf.demand).toBeCloseTo(83.33, 1);
  });
  test('the benefit is the mix of the demand and the value, discounted by the confidence', () => {
    // (100 × 0.5 + 100 × 0.5) × 0.75
    expect(scores.autosave.benefit).toBeCloseTo(75, 5);
    expect(scores.pdf.benefit).toBeCloseTo(((83.333 + 50) / 2) * 1, 1);
    expect(scores.pdf.perDay).toBeCloseTo(scores.pdf.benefit / 1, 5);
  });
  test('the weight moves the score: all value, no demand', () => {
    const s = scoreAll(HYPOTHESES, { demandWeight: 0 });
    expect(s.collab.benefit).toBeCloseTo(100 * 0.25, 5);
    expect(s.hints.benefit).toBeCloseTo(25 * 0.75, 5);
  });
  test('the order by the benefit per day puts the cheap strong idea first and the expensive weak one last', () => {
    const order = rank(HYPOTHESES, scores, 'perDay').map((h) => h.id);
    expect(order[0]).toBe('pdf');
    expect(order.at(-1)).toBe('offline');
    expect(rank(HYPOTHESES, scores, 'demand')[0].id).toBe('autosave');
    expect(rank(HYPOTHESES, scores, 'fast')[0].id).toBe('pdf');
  });
});

describe('a hypothesis that is not rated yet', () => {
  const base = { id: 'x', name: 'Новая', requests: null, days: 2, value: null, confidence: null };
  test('the score takes a middle value and a low confidence, and no requests count as no demand', () => {
    const s = scoreAll([...HYPOTHESES, base], { demandWeight: 50 }).x;
    expect(s.demand).toBe(0);
    expect(s.benefit).toBeCloseTo((0 * 0.5 + 50 * 0.5) * 0.25, 5);
  });
  test('it is named and recognised', () => {
    expect(valueName(null)).toBe('Не оценено');
    expect(confidenceName(null)).toBe('Не оценено');
    expect(isUnrated(base)).toBe(true);
    expect(isUnrated(HYPOTHESES[0])).toBe(false);
  });
  test('a new name that shares a word with one on the list is found, a different one is not', () => {
    expect(similarTo('PDF-экспорт документа', HYPOTHESES)?.id).toBe('pdf');
    expect(similarTo('Экспорт в Word', HYPOTHESES)?.id).toBe('pdf');
    expect(similarTo('Календарь встреч', HYPOTHESES)).toBe(null);
  });
});

describe('the requests and their suggestions', () => {
  test('a request goes to its topic, a thank-you to none', () => {
    expect(categorize(REQUESTS[0].text).topic.id).toBe('autosave');
    expect(categorize('Хочу импортировать документы из Word').topic.id).toBe('import');
    expect(categorize('Спасибо, всё работает хорошо').topic.id).toBe('other');
  });
  test('every request is in a suggestion at once, and the attached ones are not suggested again', () => {
    const all = suggestions(REQUESTS, {});
    expect(all.find((s) => s.topic.id === 'notifications').requests).toHaveLength(3);
    expect(all.reduce((n, s) => n + s.requests.length, 0)).toBe(REQUESTS.filter((r) => categorize(r.text).topic.id !== 'other').length);
    const done = suggestions(REQUESTS, Object.fromEntries(all[0].requests.map((r) => [r.id, 'x'])));
    expect(done.map((s) => s.topic.id)).not.toContain(all[0].topic.id);
  });
  test('every hypothesis topic points at a hypothesis of the example', () => {
    const ids = HYPOTHESES.map((h) => h.id);
    for (const s of suggestions(REQUESTS, {})) if (s.topic.hypothesis) expect(ids).toContain(s.topic.hypothesis);
  });
});

describe('the groups of the requests', () => {
  const name = (id) => ({ pdf: 'Экспорт в PDF', autosave: 'Автосохранение черновиков' })[id] || null;
  const reqs = REQUESTS.map((r) => ({ ...r, topic: categorize(r.text).topic, hypothesis: null, dismissed: false }));
  test('the groups with new requests come first, and the one without a topic is last', () => {
    const g = groupRequests(reqs, name);
    expect(g[0].open.length).toBeGreaterThanOrEqual(g[1].open.length);
    expect(g.at(-1).id).toBe('other');
  });
  test('attached requests stand in a group named like the hypothesis, and a new request of a fitting topic joins it', () => {
    const attached = reqs.map((r) => (['r1', 'r2'].includes(r.id) ? { ...r, hypothesis: 'autosave' } : r));
    const g = groupRequests(attached, name);
    const auto = g.find((x) => x.id === 'h-autosave');
    expect(auto.kind).toBe('hypothesis');
    expect(auto.title).toBe('Автосохранение черновиков');
    expect(auto.all).toHaveLength(6);
    expect(auto.open).toHaveLength(4);
    expect(g.find((x) => x.id === 'autosave')).toBeUndefined();
  });
  test('a group that is all attached goes below the ones with new requests', () => {
    const attached = reqs.map((r) => ({ ...r, read: true, ...(r.topic.id === 'pdf' ? { hypothesis: 'pdf' } : {}) }));
    const g = groupRequests(attached, name);
    const i = g.findIndex((x) => x.id === 'h-pdf');
    expect(g[i].open).toHaveLength(0);
    expect(g.slice(0, i).every((x) => x.open.length > 0)).toBe(true);
  });
});

describe('the decisions about a hypothesis', () => {
  test('every way to decide has a label and a badge, and the seeds point at hypotheses of the example', () => {
    expect(VERDICT_OPTIONS.map((o) => o.value)).toEqual(Object.keys(VERDICTS));
    for (const v of Object.values(VERDICTS)) expect(v.label && v.badge).toBeTruthy();
    const ids = HYPOTHESES.map((h) => h.id);
    for (const [id, v] of Object.entries(VERDICTS_SEED)) { expect(ids).toContain(id); expect(VERDICTS[v.decision]).toBeTruthy(); }
  });
  test('the days are said in words', () => {
    expect(days(1)).toBe('1 день');
    expect(days(3)).toBe('3 дня');
    expect(days(5)).toBe('5 дней');
  });
});

describe('the product in use at the start', () => {
  const ids = HYPOTHESES.map((h) => h.id);
  test('the plan holds only the hypotheses the team does, in sprints that exist, within the days they have', () => {
    for (const [id, sprint] of Object.entries(PLAN_SEED)) {
      expect(ids).toContain(id);
      expect(VERDICTS_SEED[id]?.decision).toBe('go');
      expect(SPRINTS.map((s) => s.id)).toContain(sprint);
    }
    for (const sp of SPRINTS) {
      const load = Object.entries(PLAN_SEED).filter(([, s]) => s === sp.id).reduce((n, [id]) => n + HYPOTHESES.find((h) => h.id === id).days, 0);
      expect(load).toBeLessThanOrEqual(sp.capacity);
    }
  });
  test('some of what the team does still waits for a sprint, and every decision is by a person of the team', () => {
    const goes = Object.entries(VERDICTS_SEED).filter(([, v]) => v.decision === 'go').map(([id]) => id);
    expect(goes.some((id) => !PLAN_SEED[id])).toBe(true);
    for (const v of Object.values(VERDICTS_SEED)) expect(USERS.map((u) => u.id)).toContain(v.by);
    for (const a of ACTIVITY_SEED) expect(USERS.map((u) => u.id)).toContain(a.by);
  });
  test('every request has a topic of its own except the thanks, and the ids are unique', () => {
    expect(new Set(REQUESTS.map((r) => r.id)).size).toBe(REQUESTS.length);
    expect(REQUESTS.filter((r) => categorize(r.text).topic.id === 'other').length).toBeLessThanOrEqual(3);
  });
});

describe('the complexity that is not rated', () => {
  test('it is not rated by default, the score divides by a middle guess and the hypothesis counts as not rated', () => {
    const h = { id: 'x', requests: 10, days: null, value: 3, confidence: 75 };
    expect(isUnrated(h)).toBe(true);
    expect(daysOf(h)).toBe(UNRATED.days);
    expect(daysName(null)).toBe('Не оценено');
    expect(daysName(3)).toBe('3 дня');
    const s = scoreAll([h], DEFAULTS).x;
    expect(s.perDay).toBeCloseTo(s.benefit / UNRATED.days);
  });
});

describe('the emoji of the hypotheses and of the topics', () => {
  test('every hypothesis and every topic has one from the list, apart from the topic without a topic', () => {
    for (const h of HYPOTHESES) expect(EMOJIS).toContain(h.emoji);
    for (const t of TOPICS) expect(EMOJIS).toContain(t.emoji);
    for (const t of TOPICS.filter((x) => x.hypothesis)) expect(t.emoji).toBe(HYPOTHESES.find((h) => h.id === t.hypothesis).emoji);
  });
});

describe('the unread requests of the groups', () => {
  const rs = REQUESTS.slice(0, 20).map((r) => ({ ...r, topic: categorize(r.text).topic, hypothesis: null, dismissed: false, read: r.ago > 5 }));
  test('a group counts its unread requests, and the groups with unread requests come first', () => {
    const g = groupRequests(rs, () => null);
    for (const x of g) expect(x.unread).toBe(x.all.filter((r) => !r.read).length);
    const firstRead = g.findIndex((x) => x.unread === 0);
    if (firstRead >= 0) expect(g.slice(firstRead).filter((x) => x.id !== 'other').every((x) => x.unread === 0)).toBe(true);
  });
});
