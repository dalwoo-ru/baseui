import { createContext, useContext, useMemo, useCallback } from '../../../src/react.js';
import { useStored } from './util.js';
import { HYPOTHESES, PAST_DECISION, CURRENT_DECISION, REQUESTS, TEAM, USERS, CAN, IMPORT_SAMPLES } from './data.js';
import { DEFAULTS, scoreAll, bestPlan, stability, rank, totals, snapshotOf, suggestions, categorize, topicById } from './core.js';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);
const KEY = 'baseui-verdict';
const initial = () => ({
  edits: {},          // the assumptions the team changed, by id of a hypothesis: { value, confidence }
  custom: [],         // the hypotheses the team added
  removed: [],        // the ids of the hypotheses taken off the list
  plan: [],           // the ids that are in the plan of the week
  compare: [],        // the ids that are put side by side
  topics: {},         // request id -> a topic the team moved it to by hand
  dismissed: {},      // request id -> true: the team skipped it
  counted: {},        // request id -> true: it was added to the number of requests of its hypothesis
  linked: { r10: 'history', r11: 'history', r13: 'templates', r14: 'templates', r15: 'templates' },   // a few requests are attached to hypotheses from the start         // request id -> the id of the hypothesis it was attached to
  total: DEFAULTS.capacity,   // the days of the period (a week, a sprint, a month, a quarter); the capacity is the free days in it
  capacity: DEFAULTS.capacity,
  session: 'anna',    // who is signed in; null when nobody is
  sources: [{ name: 'Чат поддержки', kind: 'Чат', on: true }, { name: 'Почта', kind: 'Почта', on: true }, { name: 'Интервью', kind: 'Другое', on: true }, { name: 'Отзыв в сторе', kind: 'Другое', on: true }, { name: 'Опрос', kind: 'Опрос', on: true }],
  imported: [],       // the requests that the sources the team added brought
  activity: [],       // what the people did: { id, at, by, text }
  decisions: [CURRENT_DECISION, PAST_DECISION],
  theme: 'light',
});

/** The workspace of the team: the hypotheses with their assumptions, the plan of the week, the comparison and the log of decisions. It is kept in the browser. */
export function StoreProvider({ children }) {
  const [state, setState] = useStored(KEY, initial);
  const patch = useCallback((fn) => setState((s) => ({ ...s, ...fn(s) })), [setState]);
  /** A change that is written down: who did it, when, and what. The same line from the same person within a minute is written once. */
  const patchLog = useCallback((text, fn) => setState((s) => {
    const next = { ...s, ...fn(s) };
    const top = s.activity[0];
    const same = top && top.text === text && top.by === (s.session || next.session) && Date.now() - new Date(top.at).getTime() < 60000;
    const by = s.session || next.session;
    return same || !by ? next : { ...next, activity: [{ id: `a${Date.now().toString(36)}${s.activity.length}`, at: new Date().toISOString(), by, text }, ...s.activity].slice(0, 300) };
  }), [setState]);
  const nameOf = (s, id) => [...HYPOTHESES, ...s.custom].find((h) => h.id === id)?.name || 'гипотезу';
  const api = useMemo(() => {
    // the number of requests of a hypothesis the team made is not typed: it is the requests attached to it (the first hypotheses keep their number from the data)
    const attached = (id) => Object.values(state.linked).filter((x) => x === id).length;
    const hyps = [...HYPOTHESES.filter((h) => !state.removed.includes(h.id)), ...state.custom].map((h) => ({ ...h, ...(state.edits[h.id] || {}) }))
      .map((h) => (state.custom.some((c) => c.id === h.id) ? { ...h, requests: attached(h.id) || null } : h));
    const weights = { demandWeight: DEFAULTS.demandWeight };
    const scores = scoreAll(hyps, weights);
    // a plan keeps only what is still on the list
    const plan = state.plan.filter((id) => hyps.some((h) => h.id === id));
    const best = bestPlan(hyps, scores, state.capacity);
    // only the sources that are on bring requests
    const on = new Set(state.sources.filter((x) => x.on).map((x) => x.name));
    const requests = [...REQUESTS, ...state.imported].filter((r) => on.has(r.source));
    const user = USERS.find((u) => u.id === state.session) || null;
    const topicOf = (r) => (state.topics[r.id] ? topicById(state.topics[r.id]) : categorize(r.text).topic);
    return {
      ...state, hyps, weights, scores, plan,
      compare: state.compare.filter((id) => hyps.some((h) => h.id === id)),
      best,
      requests: requests.map((r) => ({ ...r, topic: topicOf(r), hypothesis: state.linked[r.id] || null, dismissed: !!state.dismissed[r.id] })),
      suggestions: suggestions(requests, { ...state.linked, ...state.dismissed }, topicOf),
      linkedTo: (id) => requests.filter((r) => state.linked[r.id] === id),
      sourceCounts: Object.fromEntries(state.sources.map((x) => [x.name, [...REQUESTS, ...state.imported].filter((r) => r.source === x.name).length])),
      user, team: TEAM, members: USERS, can: (what) => !!user && CAN[user.role].includes(what),
      authorOf: (id) => USERS.find((u) => u.id === id) || null,
      stability: stability(hyps, weights, state.capacity, best.ids),
      planStability: stability(hyps, weights, state.capacity, plan),
      planTotals: totals(plan, hyps, scores),
      byId: (id) => hyps.find((h) => h.id === id),
      order: (sort) => rank(hyps, scores, sort),
      snapshot: () => snapshotOf(hyps, scores),

      /** Attach requests to a hypothesis; with `count` the number of its requests grows by them. */
      attachRequests: (ids, hypothesisId, { count = false } = {}) => patchLog(`Добавил запросы (${ids.length}) к «${nameOf(state, hypothesisId)}»`, (s) => {
        const linked = { ...s.linked, ...Object.fromEntries(ids.map((id) => [id, hypothesisId])) };
        if (!count) return { linked };
        const base = [...HYPOTHESES, ...s.custom].find((h) => h.id === hypothesisId);
        const now = { ...(base || {}), ...(s.edits[hypothesisId] || {}) };
        return { linked, counted: { ...s.counted, ...Object.fromEntries(ids.map((id) => [id, true])) }, edits: { ...s.edits, [hypothesisId]: { ...(s.edits[hypothesisId] || {}), requests: (now.requests ?? 0) + ids.length } } };
      }),
      dismissRequests: (ids) => patchLog(`Пропустил запросы (${ids.length})`, (s) => ({ dismissed: { ...s.dismissed, ...Object.fromEntries(ids.map((id) => [id, true])) } })),
      /** Back to the new ones: what was added to the number of requests of a hypothesis is taken off it. */
      restoreRequests: (ids) => patchLog(`Вернул запросы в новые (${ids.length})`, (s) => {
        const edits = { ...s.edits };
        const take = {};
        for (const id of ids) if (s.counted[id] && s.linked[id]) take[s.linked[id]] = (take[s.linked[id]] || 0) + 1;
        for (const [hid, n] of Object.entries(take)) {
          const base = [...HYPOTHESES, ...s.custom].find((h) => h.id === hid);
          const now = { ...(base || {}), ...(s.edits[hid] || {}) };
          edits[hid] = { ...(s.edits[hid] || {}), requests: Math.max(0, (now.requests ?? 0) - n) };
        }
        const without = (map) => Object.fromEntries(Object.entries(map).filter(([k]) => !ids.includes(k)));
        return { edits, linked: without(s.linked), counted: without(s.counted), dismissed: without(s.dismissed) };
      }),
      moveRequest: (id, topicId) => patchLog(`Перенёс запрос в тему «${topicById(topicId).title}»`, (s) => ({ topics: { ...s.topics, [id]: topicId } })),
      togglePlan: (id) => patch((s) => ({ plan: s.plan.includes(id) ? s.plan.filter((x) => x !== id) : [...s.plan, id] })),
      setPlan: (ids) => patch(() => ({ plan: ids })),
      toggleCompare: (id) => patch((s) => ({ compare: s.compare.includes(id) ? s.compare.filter((x) => x !== id) : s.compare.length >= 4 ? s.compare : [...s.compare, id] })),
      setCompare: (ids) => patch(() => ({ compare: ids })),
      setAssumption: (id, change) => patchLog(`Изменил «${nameOf(state, id)}»`, (s) => ({ edits: { ...s.edits, [id]: { ...(s.edits[id] || {}), ...change } } })),
      resetAssumptions: (id) => patch((s) => { const edits = { ...s.edits }; delete edits[id]; return { edits }; }),
      setCapacity: (capacity) => patch((s) => ({ capacity: Math.max(0.5, Math.min(s.total, Number(capacity) || DEFAULTS.capacity)) })),
      setTotal: (total) => patch((s) => { const t = Math.max(1, Math.min(365, Number(total) || s.total)); return { total: t, capacity: Math.min(s.capacity, t) }; }),
      addHypothesis: (h) => {
        const id = `c${Date.now().toString(36)}`;
        patchLog(`Добавил гипотезу «${h.name}»`, (s) => ({ custom: [...s.custom, { id, by: s.session, at: new Date().toISOString().slice(0, 10), kind: 'Своя', what: '', evidence: '', why: '', sure: '', daysWhy: '', risk: '', ...h }] }));
        return id;
      },
      removeHypothesis: (id) => patchLog(`Убрал гипотезу «${nameOf(state, id)}»`, (s) => (s.custom.some((h) => h.id === id)
        ? { custom: s.custom.filter((h) => h.id !== id), plan: s.plan.filter((x) => x !== id), compare: s.compare.filter((x) => x !== id) }
        : { removed: [...s.removed, id], plan: s.plan.filter((x) => x !== id), compare: s.compare.filter((x) => x !== id) })),
      restoreHypotheses: () => patch(() => ({ removed: [] })),
      commitDecision: (decision) => {
        const record = { id: `d${Date.now().toString(36)}`, by: state.session, at: new Date().toISOString(), outcome: 'open', note: '', ...decision };
        patchLog(`Зафиксировал решение «${record.title}»`, (s) => ({ decisions: [record, ...s.decisions], plan: [] }));
        return record;
      },
      setOutcome: (id, outcome, note) => patchLog(`Изменил итог решения «${state.decisions.find((d) => d.id === id)?.title || ''}»`, (s) => ({ decisions: s.decisions.map((d) => (d.id === id ? { ...d, outcome, ...(note !== undefined ? { note } : {}) } : d)) })),
      removeDecision: (id) => patchLog(`Удалил решение «${state.decisions.find((d) => d.id === id)?.title || ''}»`, (s) => ({ decisions: s.decisions.filter((d) => d.id !== id) })),
      login: (userId) => patchLog('Вошёл', () => ({ session: userId })),
      logout: () => patchLog('Вышел', () => ({ session: null })),
      toggleSource: (name) => patchLog(`${state.sources.find((x) => x.name === name)?.on ? 'Выключил' : 'Включил'} источник «${name}»`, (s) => ({ sources: s.sources.map((x) => (x.name === name ? { ...x, on: !x.on } : x)) })),
      /** A new source brings a few requests of its own, so the demo has something to sort. */
      addSource: ({ name, kind }) => patchLog(`Добавил источник «${name}»`, (s) => {
        const shift = name.length % IMPORT_SAMPLES.length;
        const brought = [0, 1, 2].map((i) => ({ id: `i${Date.now().toString(36)}${i}`, source: name, ago: i, text: IMPORT_SAMPLES[(shift + i * 2) % IMPORT_SAMPLES.length] }));
        return { sources: [...s.sources, { name, kind, on: true, custom: true }], imported: [...s.imported, ...brought] };
      }),
      setTheme: (theme) => patch(() => ({ theme })),
      reset: () => setState(initial()),
    };
  }, [state, patch, setState]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
