// The model of the product, as pure functions: how a hypothesis is scored (its benefit and the benefit per day), the steps of a rating, the topics the requests are sorted into
// and the groups of the requests, and the ways to decide about a hypothesis. Nothing here knows about a page; tests/core.test.mjs holds it.
//
// A hypothesis: { id, name, requests, days, value (1..4 or null), confidence (25..100 or null) }.
//   requests and days are the facts the team has; value and confidence are assumptions of the team (not rated until the team makes them).
// The score, in short:
//   demand   = requests as a share of the largest one, 0..100
//   worth    = value as a share of 4, 0..100
//   benefit  = (demand × w + worth × (1 − w)) × confidence      "the expected benefit", 0..100
//   perDay   = benefit ÷ days                                    "the benefit per day": how fast the idea pays back the time
export const DEFAULTS = { demandWeight: 50 };
/** The steps of a rating, for the value and for the confidence alike: 1..4 for the value, 25..100 (%) for the confidence. Nothing chosen is "not rated". */
export const LEVELS = ['Низкая', 'Средняя', 'Высокая', 'Очень высокая'];
export const NOT_RATED = 'Не оценено';
export const LEVEL_OPTIONS = [{ value: '0', label: NOT_RATED }, ...LEVELS.map((label, i) => ({ value: String(i + 1), label }))];
/** What the score takes for an assumption nobody has made yet: a middle value and a low confidence, so that an unrated idea neither leads nor vanishes. */
export const UNRATED = { value: 2, confidence: 25, days: 3 };
/** The steps of the complexity to choose from, in days of development; above them the team types the exact number. */
export const DAY_STEPS = [1, 2, 3, 4, 5];
/** The hypothesis on the list whose name shares a word with a new name (words of four letters and more, compared by their first five letters). */
export function similarTo(name, hyps) {
  const words = (t) => new Set(String(t).toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 4).map((w) => w.slice(0, 5)));
  const mine = words(name);
  if (!mine.size) return null;
  return hyps.find((h) => [...words(h.name)].some((w) => mine.has(w))) || null;
}
export const isUnrated = (h) => h.value == null || h.confidence == null || h.days == null;
/** The days the score divides by: the real ones, or a middle guess for a hypothesis whose complexity is not rated. */
export const daysOf = (h) => (h.days > 0 ? h.days : UNRATED.days);
export const daysName = (d) => (d == null || !(d > 0) ? NOT_RATED : days(d));
export const valueName = (v) => (v == null ? NOT_RATED : LEVELS[Math.min(4, Math.max(1, Math.round(v))) - 1]);
export const confidenceLevel = (c) => Math.min(4, Math.max(1, Math.round(c / 25)));
export const confidenceName = (c) => (c == null ? NOT_RATED : LEVELS[confidenceLevel(c) - 1]);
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
    out[h.id] = { demand, worth, benefit, perDay: benefit / daysOf(h) };
  }
  return out;
}

export const SORTS = {
  perDay: { label: 'Польза в день', by: (s) => s.perDay },
  benefit: { label: 'Польза', by: (s) => s.benefit },
  demand: { label: 'Спрос', by: (s) => s.demand },
  fast: { label: 'Быстрее', by: (s, h) => -daysOf(h) },
};
/** The hypotheses in the order of a sort (the best first); ties keep the order of the list. */
export function rank(hyps, scores, sort = 'perDay') {
  const by = (SORTS[sort] || SORTS.perDay).by;
  return hyps.map((h, i) => ({ h, i })).sort((a, b) => by(scores[b.h.id], b.h) - by(scores[a.h.id], a.h) || a.i - b.i).map((x) => x.h);
}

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

const dateRu = (iso) => (iso ? new Date(iso).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/\s*г\.$/, '') : '');
export { dateRu };

// ---- the requests: what the AI does with them (here a fixed set of rules, no server)

/** The topics the AI knows: a title for a suggestion, a category, the words that give a request away, and the hypothesis it belongs to when the team has one. */
export const TOPICS = [
  { id: 'autosave', hypothesis: 'autosave', emoji: '💾', category: 'Надёжность', title: 'Потеря текста при сбое или закрытой вкладке', words: ['пропал', 'потерял', 'не сохранил', 'автосохран', 'сохранялся сам', 'сохранялось само', 'сохраняйте', 'на лету', 'сбой', 'сохранить вручную'] },
  { id: 'pdf', hypothesis: 'pdf', emoji: '📄', category: 'Экспорт', title: 'Скачивание документа в PDF', words: ['pdf', 'выгрузк', 'скачать документ', 'печатать'] },
  { id: 'history', hypothesis: 'history', emoji: '⏰', category: 'Версии', title: 'История изменений и возврат к версии', words: ['истори', 'старой версии', 'прошлой версии', 'откатить', 'что было в документе', 'удалил'] },
  { id: 'templates', hypothesis: 'templates', emoji: '🧩', category: 'Старт', title: 'Готовые шаблоны документов', words: ['шаблон', 'заготовк', 'пустого листа'] },
  { id: 'collab', hypothesis: 'collab', emoji: '👥', category: 'Команда', title: 'Совместное редактирование в реальном времени', words: ['совместн', 'одновременно', 'курсор коллеги', 'писать вдвоём'] },
  { id: 'hints', hypothesis: 'hints', emoji: '💡', category: 'Обучение', title: 'Подсказки в интерфейсе для новичков', words: ['подсказк', 'непонятно', 'не понял', 'без обучения'] },
  { id: 'sharing', hypothesis: 'sharing', emoji: '🔗', category: 'Доступ', title: 'Доступ к документу по ссылке', words: ['по ссылке', 'поделиться', 'доступ для гостей', 'открыть доступ', 'для гостей', 'просмотр по ссылке', 'ссылку на документ', 'ссылка для чтения'] },
  { id: 'dark', hypothesis: 'dark', emoji: '🌙', category: 'Оформление', title: 'Тёмная тема', words: ['тёмн', 'темн', 'ночью', 'глаза устают'] },
  { id: 'comments', hypothesis: 'comments', emoji: '💬', category: 'Команда', title: 'Комментарии к фрагменту текста', words: ['к фрагменту', 'выделенному тексту', 'комментировать', 'оставить комментарий', 'заметку на полях', 'комментарий к абзацу'] },
  { id: 'tables', hypothesis: 'tables', emoji: '🧮', category: 'Редактор', title: 'Таблицы с формулами', words: ['формул', 'сумма в ячейке', 'ячейк', 'сумму'] },
  { id: 'offline', hypothesis: 'offline', emoji: '📴', category: 'Надёжность', title: 'Работа без интернета', words: ['без интернета', 'офлайн', 'без сети', 'в самолёте'] },
  { id: 'api', hypothesis: 'api', emoji: '🔌', category: 'Интеграции', title: 'Публичный API и вебхуки', words: ['api', 'вебхук', 'своими скриптами'] },
  { id: 'notifications', hypothesis: null, emoji: '🔔', category: 'Команда', title: 'Уведомления о комментариях и ответах', words: ['уведомлен', 'письмо, когда', 'упоминают', 'ответил'] },
  { id: 'import', hypothesis: null, emoji: '📥', category: 'Интеграции', title: 'Импорт документов из Word и Google Docs', words: ['импорт', 'docx', 'word', 'google docs'] },
  { id: 'mobile', hypothesis: null, emoji: '📱', category: 'Платформы', title: 'Работа с документами на телефоне', words: ['мобильн', 'с телефона', 'приложени'] },
  { id: 'search', hypothesis: null, emoji: '🔍', category: 'Навигация', title: 'Поиск по тексту документов', words: ['поиск', 'найти нужный документ'] },
];
export const OTHER = { id: 'other', emoji: '', hypothesis: null, category: 'Прочее', title: 'Без темы', words: [] };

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
 * The groups with unread requests come first, the most unread first, then the ones with new (not attached) requests; the group without a topic is the last.
 * { id, kind: 'hypothesis' | 'topic', topic, title, fit, all, open, unread }
 */
export function groupRequests(requests, hypothesisName, hypothesisEmoji = (_id) => '') {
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
      return { id, kind: hyp ? 'hypothesis' : 'topic', unread: all.filter((r) => !r.read).length, emoji: (hyp ? hypothesisEmoji(hyp) : topic.emoji) || '', topic, title: hyp ? hypothesisName(hyp) : topic.title, fit: hyp || topic.hypothesis || null, all, open: all.filter((r) => !handled(r)) };
    })
    .sort((a, b) => Number(a.id === 'other') - Number(b.id === 'other') || Number(b.unread > 0) - Number(a.unread > 0) || b.unread - a.unread || Number(b.open.length > 0) - Number(a.open.length > 0) || b.open.length - a.open.length || b.all.length - a.all.length);
}

// ---- what the team decides about a hypothesis

/** The ways to decide about a hypothesis. A hypothesis with no decision is waiting for one. */
export const VERDICTS = {
  go: { label: 'Делаем', badge: 'success-light' },
  no: { label: 'Не делаем', badge: 'critical-light' },
  wait: { label: 'Ждём больше сигналов', badge: 'warning-light' },
  later: { label: 'Отложить', badge: 'secondary' },
};
export const VERDICT_OPTIONS = Object.entries(VERDICTS).map(([value, v]) => ({ value, label: v.label }));
export const PENDING = 'Ждёт решения';

/** The emoji to choose from for a topic or a hypothesis. */
export const EMOJIS = ['💡', '🎯', '🚀', '⚡', '🔥', '✨', '🧩', '🧪', '🛠️', '🔧', '⚙️', '🔌', '📄', '📝', '📋', '📊', '📈', '📥', '📤', '📎', '🔗', '🔍', '🔔', '💬', '👥', '👤', '🔒', '🔑', '💾', '⏰', '📅', '🧮', '🌙', '☀️', '🎨', '🖼️', '📱', '💻', '🌐', '📴', '✅', '⚠️', '❤️', '⭐', '🏷️', '🧭', '🎁', '🤝'];
