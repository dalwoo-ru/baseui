// The model of the decision, as pure functions: how a hypothesis is scored, which plan fits the capacity best, how stable that plan is, and what a decision record says.
// Nothing here knows about the page; tests/core.test.mjs holds it.
//
// A hypothesis: { id, name, requests, days, value (1..5), confidence (0..100) }.
//   requests and days are the facts the team has; value and confidence are assumptions of the team, and the page says so wherever they are used.
// The score, in short:
//   demand   = requests as a share of the largest one, 0..100
//   worth    = value as a share of 5, 0..100
//   benefit  = (demand × w + worth × (1 − w)) × confidence      "the expected benefit", 0..100: what the idea is worth, discounted by how sure we are of it
//   perDay   = benefit ÷ days                                    "the benefit per day": how fast the idea pays back the time
// A plan is a set of hypotheses that fits the capacity (days of development); the best plan is the one with the largest total benefit, found exactly (a set of up to 18 hypotheses).

export const DEFAULTS = { capacity: 5, demandWeight: 50 };
/** The steps of a rating, for the value and for the confidence alike: 1..4 for the value, 25..100 (%) for the confidence. Nothing chosen is "not rated". */
export const LEVELS = ['Низкая', 'Средняя', 'Высокая', 'Очень высокая'];
export const NOT_RATED = 'Не оценено';
export const LEVEL_OPTIONS = [{ value: '0', label: NOT_RATED }, ...LEVELS.map((label, i) => ({ value: String(i + 1), label }))];
/** What the score takes for an assumption nobody has made yet: a middle value and a low confidence, so that an unrated idea neither leads nor vanishes. */
export const UNRATED = { value: 2, confidence: 25 };
/** The hypothesis on the list whose name shares a word with a new name (words of four letters and more, compared by their first five letters). */
export function similarTo(name, hyps) {
  const words = (t) => new Set(String(t).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4).map((w) => w.slice(0, 5)));
  const mine = words(name);
  if (!mine.size) return null;
  return hyps.find((h) => [...words(h.name)].some((w) => mine.has(w))) || null;
}
export const isUnrated = (h) => h.value == null || h.confidence == null;
export const valueName = (v) => (v == null ? NOT_RATED : LEVELS[Math.min(4, Math.max(1, Math.round(v))) - 1]);
export const confidenceLevel = (c) => Math.min(4, Math.max(1, Math.round(c / 25)));
export const confidenceName = (c) => (c == null ? NOT_RATED : LEVELS[confidenceLevel(c) - 1]);
export const VALUE_LABELS = { 1: 'почти не заметят', 2: 'небольшой эффект', 3: 'заметный эффект', 4: 'сильный эффект', 5: 'меняет работу с продуктом' };
const EPS = 1e-9;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
export const round = (n, digits = 0) => { const k = 10 ** digits; return Math.round((Number(n) + Number.EPSILON) * k) / k; };

/** The score of every hypothesis: { [id]: { demand, worth, benefit, perDay } }. `weights.demandWeight` is the share of the demand in the benefit, in percent. */
export function scoreAll(hyps, weights = DEFAULTS) {
  const w = clamp(weights.demandWeight ?? DEFAULTS.demandWeight, 0, 100) / 100;
  const top = Math.max(1, ...hyps.map((h) => h.requests ?? 0));
  const out = {};
  for (const h of hyps) {
    const demand = ((h.requests ?? 0) / top) * 100;
    const worth = (clamp(h.value ?? UNRATED.value, 1, 4) / 4) * 100;
    const benefit = (demand * w + worth * (1 - w)) * (clamp(h.confidence ?? UNRATED.confidence, 0, 100) / 100);
    out[h.id] = { demand, worth, benefit, perDay: h.days > 0 ? benefit / h.days : 0 };
  }
  return out;
}

export const SORTS = {
  perDay: { label: 'Польза в день', by: (s) => s.perDay },
  benefit: { label: 'Польза', by: (s) => s.benefit },
  demand: { label: 'Спрос', by: (s) => s.demand },
  fast: { label: 'Быстрее', by: (s, h) => -h.days },
};
/** The hypotheses in the order of a sort (the best first); ties keep the order of the list. */
export function rank(hyps, scores, sort = 'perDay') {
  const by = (SORTS[sort] || SORTS.perDay).by;
  return hyps.map((h, i) => ({ h, i })).sort((a, b) => by(scores[b.h.id], b.h) - by(scores[a.h.id], a.h) || a.i - b.i).map((x) => x.h);
}

const sum = (ids, f) => ids.reduce((n, id) => n + f(id), 0);
/** The totals of a set of ids: days and benefit. */
export function totals(ids, hyps, scores) {
  const byId = new Map(hyps.map((h) => [h.id, h]));
  return { days: round(sum(ids, (id) => byId.get(id)?.days ?? 0), 2), benefit: sum(ids, (id) => scores[id]?.benefit ?? 0), count: ids.length };
}

/** Every set of hypotheses that fits the capacity: [{ ids, days, benefit }] (for up to 18 hypotheses; more are cut to the best by the benefit per day). */
export function feasibleSets(hyps, scores, capacity) {
  const list = hyps.length <= 18 ? hyps : rank(hyps, scores, 'perDay').slice(0, 18);
  const n = list.length;
  const out = [];
  for (let mask = 1; mask < 1 << n; mask += 1) {
    let days = 0; let benefit = 0;
    for (let i = 0; i < n; i += 1) if (mask & (1 << i)) { days += list[i].days; benefit += scores[list[i].id].benefit; }
    if (days <= capacity + EPS) out.push({ mask, ids: list.filter((_, i) => mask & (1 << i)).map((h) => h.id), days: round(days, 2), benefit });
  }
  return out;
}

/** The plans worth a look: the sets that fit and cannot take one more hypothesis, the best by the benefit first. Ties go to the one that takes fewer days. */
export function bestPlans(hyps, scores, capacity, count = 3) {
  const all = feasibleSets(hyps, scores, capacity);
  const minDays = Math.min(...hyps.map((h) => h.days));
  const maximal = all.filter((s) => capacity - s.days < minDays - EPS || !hyps.some((h) => !s.ids.includes(h.id) && s.days + h.days <= capacity + EPS));
  maximal.sort((a, b) => b.benefit - a.benefit || a.days - b.days || a.ids.length - b.ids.length);
  return maximal.slice(0, count).map(({ ids, days, benefit }) => ({ ids, days, benefit }));
}
export const bestPlan = (hyps, scores, capacity) => bestPlans(hyps, scores, capacity, 1)[0] || { ids: [], days: 0, benefit: 0 };

// a small seeded generator, so the same data gives the same stability
function mulberry(seed) {
  let a = seed >>> 0;
  return () => { a += 0x6d2b79f5; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/**
 * How sure the team can be of the plan: the assumptions are moved a little many times (the weight of the demand 20..80, the value ±1, the confidence ±20 points),
 * and the best plan is found each time. Returns the share of the runs in which the plan is the same, and how often each hypothesis is in the best plan.
 */
export function stability(hyps, weights, capacity, plan, { runs = 240, seed = 7 } = {}) {
  const rnd = mulberry(seed);
  const key = (ids) => [...ids].sort().join('|');
  const base = key(plan);
  const seen = Object.fromEntries(hyps.map((h) => [h.id, 0]));
  let same = 0;
  for (let r = 0; r < runs; r += 1) {
    const moved = hyps.map((h) => ({ ...h, value: clamp((h.value ?? UNRATED.value) + Math.round(rnd() * 2 - 1), 1, 4), confidence: clamp((h.confidence ?? UNRATED.confidence) + (rnd() * 40 - 20), 5, 100) }));
    const w = { demandWeight: 20 + rnd() * 60 };
    const best = bestPlan(moved, scoreAll(moved, w), capacity);
    if (key(best.ids) === base) same += 1;
    best.ids.forEach((id) => { seen[id] += 1; });
  }
  return { share: same / runs, runs, byId: Object.fromEntries(Object.entries(seen).map(([id, n]) => [id, n / runs])) };
}
export const stabilityWord = (share) => (share >= 0.7 ? 'высокая' : share >= 0.4 ? 'средняя' : 'низкая');

const nf = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
export const num = (n, digits = 0) => (digits ? nf.format(round(n, digits)) : String(Math.round(n)));
/** "1 день", "3 дня", "5 дней", "0,5 дня". */
export function days(n) {
  const v = round(n, 1);
  if (!Number.isInteger(v)) return `${nf.format(v)} дня`;
  const t = v % 100; const u = v % 10;
  return `${v} ${t >= 11 && t <= 14 ? 'дней' : u === 1 ? 'день' : u >= 2 && u <= 4 ? 'дня' : 'дней'}`;
}
export function plural(n, one, few, many) {
  const t = n % 100; const u = n % 10;
  return `${n} ${t >= 11 && t <= 14 ? many : u === 1 ? one : u >= 2 && u <= 4 ? few : many}`;
}

/** Why a hypothesis is not in the plan, in a sentence the team can sign (the page lets them edit it). */
export function reasonNotChosen(h, plan, hyps, scores, capacity) {
  const t = totals(plan, hyps, scores);
  const left = round(capacity - t.days, 2);
  const s = scores[h.id];
  if (!plan.length) return 'Пока ничего не выбрано.';
  if (h.days > capacity + EPS) return `Не укладывается в ресурс: нужно ${days(h.days)}, всего есть ${days(capacity)}.`;
  const chosen = plan.map((id) => hyps.find((x) => x.id === id)).filter(Boolean);
  const bestPerDay = Math.max(...chosen.map((c) => scores[c.id].perDay));
  if (h.days > left + EPS) {
    const room = left > EPS ? `нужно ${days(h.days)}, свободно ${days(left)}` : `нужно ${days(h.days)}, а ресурс недели уже занят выбранным`;
    return chosen.some((c) => scores[c.id].perDay > s.perDay)
      ? `Не помещается рядом с выбранным: ${room}. Польза в день ниже (${num(s.perDay, 1)} против ${num(bestPerDay, 1)}).`
      : `Не помещается рядом с выбранным: ${room}.`;
  }
  if ((h.confidence ?? UNRATED.confidence) < 50) return `Пока слишком мало уверенности (${confidenceName(h.confidence).toLowerCase()}): сначала проверим, что это действительно нужно.`;
  return `Можно взять следующей: польза в день ${num(s.perDay, 1)}, ресурс на неделю уже занят.`;
}

/** What the team says at the moment of the decision, for the record. */
export function snapshotOf(hyps, scores) {
  return hyps.map((h) => ({ id: h.id, name: h.name, requests: h.requests, days: h.days, value: h.value, confidence: h.confidence, benefit: round(scores[h.id].benefit, 1), perDay: round(scores[h.id].perDay, 1) }));
}

export const OUTCOMES = { open: 'Ждём результат', confirmed: 'Подтвердилось', rejected: 'Не подтвердилось', revisit: 'Пересмотреть' };

const dateRu = (iso) => (iso ? new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/\s*г\.$/, '') : '');
export { dateRu };

/** The record as text (for a document or a chat). */
export function decisionMarkdown(d) {
  const chosen = d.snapshot.filter((s) => d.plan.includes(s.id));
  const rest = d.snapshot.filter((s) => !d.plan.includes(s.id));
  const lines = [
    `# ${d.title}`,
    `${dateRu(d.at)} · ресурс ${days(d.capacity)}, в плане ${days(d.days)}`,
    '',
    '## Берём в работу',
    ...chosen.map((s) => `- ${s.name}: ${s.requests} запросов, ${days(s.days)}, польза ${num(s.benefit)} (${num(s.perDay, 1)} в день)`),
    '',
    '## Почему',
    d.rationale,
  ];
  if (rest.length) lines.push('', '## Почему не остальное', ...rest.map((s) => `- ${s.name}: ${d.rejected?.[s.id] || '—'}`));
  if (d.metric) lines.push('', '## Как поймём, что сработало', d.metric + (d.review ? ` (проверим ${dateRu(d.review)})` : ''));
  if (d.risks) lines.push('', '## Риски и допущения', d.risks);
  return lines.join('\n');
}

/** The title of a decision from the plan: "Берём: A и B". */
export function titleOf(plan, hyps) {
  const names = plan.map((id) => hyps.find((h) => h.id === id)?.name).filter(Boolean);
  if (!names.length) return 'Решение';
  return `Берём: ${names.length > 2 ? `${names.slice(0, -1).join(', ')} и ${names.at(-1)}` : names.join(' и ')}`;
}


// ---- the requests: what the AI does with them (here a fixed set of rules, no server)

/** The topics the AI knows: a title for a suggestion, a category, the words that give a request away, and the hypothesis it belongs to when the team has one. */
export const TOPICS = [
  { id: 'autosave', hypothesis: 'autosave', category: 'Надёжность', title: 'Потеря текста при сбое или закрытой вкладке', words: ['пропал', 'потерял', 'не сохранил', 'автосохран', 'сохранялся сам', 'сохранялось само', 'сохраняйте', 'на лету', 'сбой', 'сохранить вручную'] },
  { id: 'pdf', hypothesis: 'pdf', category: 'Экспорт', title: 'Скачивание документа в PDF', words: ['pdf', 'выгрузк', 'скачать документ', 'печатать'] },
  { id: 'history', hypothesis: 'history', category: 'Версии', title: 'История изменений и возврат к версии', words: ['истори', 'старой версии', 'прошлой версии', 'откатить', 'что было в документе', 'удалил'] },
  { id: 'templates', hypothesis: 'templates', category: 'Старт', title: 'Готовые шаблоны документов', words: ['шаблон', 'заготовк', 'пустого листа'] },
  { id: 'collab', hypothesis: 'collab', category: 'Команда', title: 'Совместное редактирование в реальном времени', words: ['совместн', 'одновременно', 'курсор коллеги', 'писать вдвоём'] },
  { id: 'hints', hypothesis: 'hints', category: 'Обучение', title: 'Подсказки в интерфейсе для новичков', words: ['подсказк', 'непонятно', 'не понял', 'без обучения'] },
  { id: 'notifications', hypothesis: null, category: 'Команда', title: 'Уведомления о комментариях и ответах', words: ['уведомлен', 'письмо, когда', 'упоминают', 'ответил'] },
  { id: 'import', hypothesis: null, category: 'Интеграции', title: 'Импорт документов из Word и Google Docs', words: ['импорт', 'docx', 'word', 'google docs'] },
  { id: 'mobile', hypothesis: null, category: 'Платформы', title: 'Работа с документами на телефоне', words: ['мобильн', 'с телефона', 'приложени'] },
  { id: 'search', hypothesis: null, category: 'Навигация', title: 'Поиск по тексту документов', words: ['поиск', 'найти нужный документ'] },
];
export const OTHER = { id: 'other', hypothesis: null, category: 'Прочее', title: 'Без темы', words: [] };

/** The topic of a text and how sure the AI is: two words or more is high, one is medium, none is "other". */
export function categorize(text) {
  const t = String(text).toLowerCase();
  let best = null;
  for (const topic of TOPICS) {
    const hits = topic.words.filter((w) => t.includes(w)).length;
    if (hits && (!best || hits > best.hits)) best = { topic, hits };
  }
  return best ? { topic: best.topic, sure: best.hits >= 2 ? 'high' : 'medium' } : { topic: OTHER, sure: 'none' };
}

/** The suggestions: the requests that are not attached yet, grouped by topic the moment they arrive, the most asked first. { topic, requests, sources } */
export const topicById = (id) => TOPICS.find((t) => t.id === id) || OTHER;
export function suggestions(requests, linked, topicOf = (r) => categorize(r.text).topic) {
  const groups = new Map();
  for (const r of requests) {
    if (linked[r.id]) continue;
    const topic = topicOf(r);
    if (topic.id === 'other') continue;
    if (!groups.has(topic.id)) groups.set(topic.id, { topic, requests: [] });
    groups.get(topic.id).requests.push(r);
  }
  return [...groups.values()]
    .map((g) => ({ ...g, sources: [...new Set(g.requests.map((r) => r.source))] }))
    .sort((a, b) => b.requests.length - a.requests.length);
}

/**
 * The groups of the requests for the inbox. A request that is attached to a hypothesis stands in the group of that hypothesis (the group is named like it);
 * a new request whose topic fits a hypothesis that already has requests joins that group; the rest stand in the group of their topic.
 * The groups with new requests come first, the most new first; the group without a topic is the last.
 * { id, kind: 'hypothesis' | 'topic', topic, title, fit, all, open }
 */
export function groupRequests(requests, hypothesisName) {
  const handled = (r) => !!(r.hypothesis || r.dismissed);
  const attachedTo = new Set(requests.filter((r) => r.hypothesis && hypothesisName(r.hypothesis)).map((r) => r.hypothesis));
  const keyOf = (r) => {
    if (r.hypothesis && hypothesisName(r.hypothesis)) return `h-${r.hypothesis}`;
    if (r.topic.hypothesis && attachedTo.has(r.topic.hypothesis)) return `h-${r.topic.hypothesis}`;
    return r.topic.id;
  };
  const map = new Map();
  for (const r of requests) {
    const id = keyOf(r);
    if (!map.has(id)) map.set(id, { id, requests: [] });
    map.get(id).requests.push(r);
  }
  return [...map.values()]
    .map(({ id, requests: all }) => {
      const hyp = id.startsWith('h-') ? id.slice(2) : null;
      const topic = all[0].topic;
      return { id, kind: hyp ? 'hypothesis' : 'topic', topic, title: hyp ? hypothesisName(hyp) : topic.title, fit: hyp || topic.hypothesis || null, all, open: all.filter((r) => !handled(r)) };
    })
    .sort((a, b) => Number(a.id === 'other') - Number(b.id === 'other') || Number(b.open.length > 0) - Number(a.open.length > 0) || b.open.length - a.open.length || b.all.length - a.all.length);
}
