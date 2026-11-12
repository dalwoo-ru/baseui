// The model of the decision (example/core.js): the score, the best plan, its stability, the reasons and the record.
import { describe, expect, test } from 'vitest';
import { scoreAll, rank, totals, bestPlans, bestPlan, stability, days, reasonNotChosen, decisionMarkdown, titleOf, snapshotOf, DEFAULTS, valueName, confidenceName, isUnrated, similarTo, categorize, suggestions } from '../example/core.js';
import { HYPOTHESES, PAST_DECISION, REQUESTS } from '../example/data.js';

const scores = scoreAll(HYPOTHESES, DEFAULTS);
const ids = (plan) => [...plan.ids].sort();

describe('the score', () => {
  test('the demand is the share of the largest number of requests', () => {
    expect(scores.autosave.demand).toBe(100);
    expect(scores.pdf.demand).toBeCloseTo(83.33, 1);
  });
  test('the benefit is the mix of the demand and the value, discounted by the confidence', () => {
    // (100 × 0.5 + 100 × 0.5) × 0.8
    expect(scores.autosave.benefit).toBeCloseTo(80, 5);
    expect(scores.pdf.benefit).toBeCloseTo(((83.333 + 60) / 2) * 1, 1);
    expect(scores.pdf.perDay).toBeCloseTo(scores.pdf.benefit / 1, 5);
  });
  test('the weight moves the score: all value, no demand', () => {
    const s = scoreAll(HYPOTHESES, { demandWeight: 0 });
    expect(s.collab.benefit).toBeCloseTo(100 * 0.2, 5);
    expect(s.hints.benefit).toBeCloseTo(40 * 0.8, 5);
  });
  test('the order by the benefit per day puts the cheap strong idea first and the expensive weak one last', () => {
    const order = rank(HYPOTHESES, scores, 'perDay').map((h) => h.id);
    expect(order[0]).toBe('pdf');
    expect(order.at(-1)).toBe('collab');
    expect(rank(HYPOTHESES, scores, 'demand')[0].id).toBe('autosave');
    expect(rank(HYPOTHESES, scores, 'fast')[0].id).toBe('pdf');
  });
});

describe('the plan', () => {
  test('with 3 days the best plan is two small ideas, not the one big one that the demand points at', () => {
    const plan = bestPlan(HYPOTHESES, scores, 3);
    expect(ids(plan)).toEqual(['hints', 'pdf']);
    expect(plan.days).toBe(3);
    expect(plan.benefit).toBeGreaterThan(scores.autosave.benefit);
  });
  test('the alternatives are the other sets that fit and cannot take one more idea', () => {
    const plans = bestPlans(HYPOTHESES, scores, 3, 3);
    expect(plans.length).toBeGreaterThanOrEqual(2);
    for (const p of plans) {
      expect(p.days).toBeLessThanOrEqual(3);
      const rest = HYPOTHESES.filter((h) => !p.ids.includes(h.id));
      expect(rest.every((h) => p.days + h.days > 3)).toBe(true);
    }
    expect(plans.map((p) => ids(p).join())).toContain('autosave');
    expect(plans[0].benefit).toBeGreaterThanOrEqual(plans[1].benefit);
  });
  test('a bigger capacity takes more, and a capacity under the cheapest idea takes nothing', () => {
    expect(bestPlan(HYPOTHESES, scores, 6).ids.length).toBeGreaterThan(2);
    expect(bestPlan(HYPOTHESES, scores, 0.5).ids).toEqual([]);
  });
  test('the totals add days and benefit', () => {
    const t = totals(['pdf', 'hints'], HYPOTHESES, scores);
    expect(t.days).toBe(3);
    expect(t.benefit).toBeCloseTo(scores.pdf.benefit + scores.hints.benefit, 5);
  });
});

describe('the stability of the plan', () => {
  test('it is a share between 0 and 1, the same for the same data, and counts each idea', () => {
    const plan = bestPlan(HYPOTHESES, scores, 3).ids;
    const a = stability(HYPOTHESES, DEFAULTS, 3, plan);
    const b = stability(HYPOTHESES, DEFAULTS, 3, plan);
    expect(a.share).toBe(b.share);
    expect(a.share).toBeGreaterThan(0);
    expect(a.share).toBeLessThanOrEqual(1);
    expect(a.byId.collab).toBeLessThan(a.byId.pdf);
  });
  test('a plan that is not the best is not stable', () => {
    expect(stability(HYPOTHESES, DEFAULTS, 3, ['collab']).share).toBeLessThan(0.1);
  });
});

describe('the words', () => {
  test('days are written in Russian', () => {
    expect([1, 2, 3, 5, 11, 21, 0.5].map(days)).toEqual(['1 день', '2 дня', '3 дня', '5 дней', '11 дней', '21 день', '0,5 дня']);
  });
  test('the reasons say why an idea is out: it does not fit, or it is sure enough', () => {
    const plan = ['pdf', 'hints'];
    expect(reasonNotChosen(HYPOTHESES.find((h) => h.id === 'collab'), plan, HYPOTHESES, scores, 3)).toMatch(/Не укладывается в ресурс/);
    expect(reasonNotChosen(HYPOTHESES.find((h) => h.id === 'autosave'), plan, HYPOTHESES, scores, 3)).toMatch(/Не помещается рядом с выбранным: нужно 3 дня, а ресурс недели уже занят/);
    expect(reasonNotChosen(HYPOTHESES.find((h) => h.id === 'autosave'), [], HYPOTHESES, scores, 3)).toMatch(/ничего не выбрано/);
  });
  test('the title of a decision lists the plan', () => {
    expect(titleOf(['pdf', 'hints'], HYPOTHESES)).toBe('Берём: Экспорт в PDF и Контекстные подсказки');
    expect(titleOf(['pdf', 'hints', 'autosave'], HYPOTHESES)).toBe('Берём: Экспорт в PDF, Контекстные подсказки и Автосохранение черновиков');
  });
  test('the record is a text with the choice, the reason and the reasons against the rest', () => {
    const text = decisionMarkdown(PAST_DECISION);
    expect(text).toContain('# Берём: Тёмная тема');
    expect(text).toContain('## Почему');
    expect(text).toContain('Уведомления в почту: Не помещается');
    expect(text).toContain('Как поймём, что сработало');
    const snap = snapshotOf(HYPOTHESES, scores);
    expect(snap).toHaveLength(6);
    expect(snap[0]).toMatchObject({ id: 'autosave', benefit: 80 });
  });
});

describe('a hypothesis that is not rated yet', () => {
  const base = { id: 'x', name: 'Новая', requests: null, days: 2, value: null, confidence: null };
  test('the score takes a middle value and a low confidence, and no requests count as no demand', () => {
    const s = scoreAll([...HYPOTHESES, base], { demandWeight: 50 }).x;
    expect(s.demand).toBe(0);
    expect(s.benefit).toBeCloseTo((0 * 0.5 + 60 * 0.5) * 0.4, 5);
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
    expect(similarTo('Тёмная тема', HYPOTHESES)).toBe(null);
  });
});

describe('the requests and their suggestions', () => {
  test('a request goes to its topic, a thank-you to none', () => {
    expect(categorize(REQUESTS[0].text).topic.id).toBe('autosave');
    expect(categorize('Хочу импортировать документы из Word').topic.id).toBe('import');
    expect(categorize('Спасибо, всё работает хорошо').topic.id).toBe('other');
  });
  test('the new requests wait until they are sorted, and the attached ones are not suggested again', () => {
    const before = suggestions(REQUESTS, (r) => !r.fresh, {});
    expect(before.map((s) => s.topic.id)).not.toContain('notifications');
    const after = suggestions(REQUESTS, () => true, {});
    expect(after.find((s) => s.topic.id === 'notifications').requests).toHaveLength(3);
    const done = suggestions(REQUESTS, () => true, Object.fromEntries(after[0].requests.map((r) => [r.id, 'x'])));
    expect(done.map((s) => s.topic.id)).not.toContain(after[0].topic.id);
  });
  test('every hypothesis topic points at a hypothesis of the example', () => {
    const ids = HYPOTHESES.map((h) => h.id);
    for (const s of suggestions(REQUESTS, () => true, {})) if (s.topic.hypothesis) expect(ids).toContain(s.topic.hypothesis);
  });
});
