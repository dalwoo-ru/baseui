import { createContext, useContext, useMemo, useCallback } from '../../../src/react.js';
import { useStored } from './util.js';
import { HYPOTHESES, VERDICTS_SEED, PLAN_SEED, SPRINTS, ACTIVITY_SEED, REQUESTS, TEAM, USERS, CAN, IMPORT_SAMPLES } from './data.js';
import { DEFAULTS, daysOf, scoreAll, rank, suggestions, categorize, topicById, VERDICTS } from './core.js';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);
const KEY = 'baseui-verdict';
const range = (from, to, id) => Object.fromEntries(Array.from({ length: to - from + 1 }, (_, i) => [`r${from + i}`, id]));
const LINKED_SEED = {
  r10: 'history', r11: 'history', r13: 'templates', r14: 'templates', r15: 'templates',
  ...range(31, 36, 'sharing'), ...range(40, 45, 'dark'), ...range(46, 50, 'comments'), ...range(53, 58, 'tables'), ...range(59, 62, 'offline'), ...range(63, 64, 'api'),
};
const initial = () => ({
  edits: {},          // the assumptions the team changed, by id of a hypothesis: { value, confidence }
  custom: [],         // the hypotheses the team added
  removed: [],        // the ids of the hypotheses taken off the list
  topics: {},         // request id -> a topic the team moved it to by hand
  dismissed: {},      // request id -> true: the team skipped it
  detached: {},       // request id -> true: taken off a hypothesis by hand, so it is not attached to it again by its topic
  read: Object.fromEntries(REQUESTS.filter((r) => r.ago > 1).map((r) => [r.id, true])),   // request id -> true: read; the latest ones are not
  counted: {},        // request id -> true: it was added to the number of requests of its hypothesis
  linked: LINKED_SEED,   // request id -> the id of the hypothesis it was attached to; many are attached from the start, as in a product in use
  session: 'anna',    // who is signed in; null when nobody is
  sources: [{ name: 'Чат поддержки', kind: 'Чат', on: true }, { name: 'Почта', kind: 'Почта', on: true }, { name: 'Интервью', kind: 'Другое', on: true }, { name: 'Отзыв в сторе', kind: 'Другое', on: true }, { name: 'Опрос', kind: 'Опрос', on: true }],
  imported: [],       // the requests that the sources the team added brought
  activity: [...ACTIVITY_SEED].reverse(),   // what the people did: { id, at, by, text }, the newest first
  verdicts: VERDICTS_SEED,   // what the team decided about a hypothesis
  synced: { s24: 'autosave,sharing' },   // the sprints that were sent to the task manager: the hypotheses that were in them
  planned: PLAN_SEED,        // the sprint of a hypothesis that the team does: { [hypothesis]: sprint }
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
    const verdictOf = (id) => state.verdicts[id] || null;
    const hyps = [...HYPOTHESES.filter((h) => !state.removed.includes(h.id)), ...state.custom].map((h) => ({ ...h, ...(state.edits[h.id] || {}) }))
      .map((h) => (state.custom.some((c) => c.id === h.id) ? { ...h, requests: attached(h.id) || null } : h))
      .map((h) => ({ ...h, verdict: verdictOf(h.id) }));
    const weights = { demandWeight: DEFAULTS.demandWeight };
    const scores = scoreAll(hyps, weights);
    // only the sources that are on bring requests
    const on = new Set(state.sources.filter((x) => x.on).map((x) => x.name));
    const requests = [...REQUESTS, ...state.imported].filter((r) => on.has(r.source));
    const user = USERS.find((u) => u.id === state.session) || null;
    const topicOf = (r) => (state.topics[r.id] ? topicById(state.topics[r.id]) : categorize(r.text).topic);
    // a topic that is attached to a hypothesis (some request of it is) attaches its new requests to that hypothesis by itself, unless a person took one off by hand or skipped it
    const alive = new Set(hyps.map((h) => h.id));
    const attachedHyps = new Set(Object.values(state.linked).filter((id) => alive.has(id)));
    const hypothesisOf = (r, topic) => state.linked[r.id] || (!state.detached[r.id] && !state.dismissed[r.id] && topic.hypothesis && attachedHyps.has(topic.hypothesis) ? topic.hypothesis : null);
    // the plan: a hypothesis is in a sprint only while the team decides to do it
    const goes = hyps.filter((h) => h.verdict?.decision === 'go');
    const sprints = SPRINTS.map((sp) => {
      const items = goes.filter((h) => state.planned[h.id] === sp.id);
      return { ...sp, items, load: items.reduce((n, h) => n + (h.days || 0), 0), synced: items.length > 0 && state.synced[sp.id] === items.map((h) => h.id).sort().join(',') };
    });
    const shaped = requests.map((r) => { const topic = topicOf(r); return { ...r, topic, hypothesis: hypothesisOf(r, topic), dismissed: !!state.dismissed[r.id], read: !!state.read[r.id] }; });
    return {
      ...state, hyps, weights, scores, sprints,
      unplanned: goes.filter((h) => !SPRINTS.some((sp) => sp.id === state.planned[h.id])),
      requests: shaped,
      suggestions: suggestions(requests, { ...state.linked, ...state.dismissed }, topicOf),
      linkedTo: (id) => shaped.filter((r) => r.hypothesis === id),
      sourceCounts: Object.fromEntries(state.sources.map((x) => [x.name, [...REQUESTS, ...state.imported].filter((r) => r.source === x.name).length])),
      user, team: TEAM, members: USERS, can: (what) => !!user && CAN[user.role].includes(what),
      authorOf: (id) => USERS.find((u) => u.id === id) || null,
      byId: (id) => hyps.find((h) => h.id === id),
      order: (sort) => rank(hyps, scores, sort),

      /** Attach requests to a hypothesis; with `count` the number of its requests grows by them. */
      attachRequests: (ids, hypothesisId, { count = false } = {}) => patchLog(`Добавил запросы (${ids.length}) к «${nameOf(state, hypothesisId)}»`, (s) => {
        const linked = { ...s.linked, ...Object.fromEntries(ids.map((id) => [id, hypothesisId])) };
        const detached = Object.fromEntries(Object.entries(s.detached).filter(([k]) => !ids.includes(k)));
        if (!count) return { linked, detached };
        const base = [...HYPOTHESES, ...s.custom].find((h) => h.id === hypothesisId);
        const now = { ...(base || {}), ...(s.edits[hypothesisId] || {}) };
        return { linked, detached, counted: { ...s.counted, ...Object.fromEntries(ids.map((id) => [id, true])) }, edits: { ...s.edits, [hypothesisId]: { ...(s.edits[hypothesisId] || {}), requests: (now.requests ?? 0) + ids.length } } };
      }),
      /** The requests of a topic that a person has opened are read. */
      markRead: (ids) => patch((s) => (ids.some((id) => !s.read[id]) ? { read: { ...s.read, ...Object.fromEntries(ids.map((id) => [id, true])) } } : {})),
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
        return { edits, linked: without(s.linked), counted: without(s.counted), dismissed: without(s.dismissed), detached: { ...s.detached, ...Object.fromEntries(ids.map((id) => [id, true])) } };
      }),
      moveRequest: (id, topicId) => patchLog(`Перенёс запрос в тему «${topicById(topicId).title}»`, (s) => ({ topics: { ...s.topics, [id]: topicId } })),
      setAssumption: (id, change) => patchLog(`Изменил «${nameOf(state, id)}»`, (s) => ({ edits: { ...s.edits, [id]: { ...(s.edits[id] || {}), ...change } } })),
      resetAssumptions: (id) => patch((s) => { const edits = { ...s.edits }; delete edits[id]; return { edits }; }),
      addHypothesis: (h) => {
        const id = `c${Date.now().toString(36)}`;
        patchLog(`Добавил гипотезу «${h.name}»`, (s) => ({ custom: [...s.custom, { id, by: s.session, at: new Date().toISOString().slice(0, 10), kind: 'Своя', what: '', evidence: '', why: '', sure: '', daysWhy: '', risk: '', ...h }] }));
        return id;
      },
      removeHypothesis: (id) => patchLog(`Убрал гипотезу «${nameOf(state, id)}»`, (s) => (s.custom.some((h) => h.id === id)
        ? { custom: s.custom.filter((h) => h.id !== id) }
        : { removed: [...s.removed, id] })),
      restoreHypotheses: () => patch(() => ({ removed: [] })),
      /** The decision about a hypothesis: "we do it", "we do not", "wait for more signals" and so on, with the reason. */
      decide: (id, decision, note) => patchLog(`${VERDICTS[decision].label}: «${nameOf(state, id)}»`, (s) => ({ verdicts: { ...s.verdicts, [id]: { decision, note: note || '', by: s.session, at: new Date().toISOString() } } })),
      clearDecision: (id) => patchLog(`Снял решение: «${nameOf(state, id)}»`, (s) => { const v = { ...s.verdicts }; delete v[id]; return { verdicts: v }; }),
      /** Put a hypothesis that the team does into a sprint (or move it to another one). */
      plan: (id, sprintId) => patchLog(`Поставил «${nameOf(state, id)}» в «${SPRINTS.find((x) => x.id === sprintId)?.name}»`, (s) => ({ planned: { ...s.planned, [id]: sprintId } })),
      /** The hypotheses that wait for a sprint go to the sprints by the benefit a day, the best first, into the first sprint that has the days; returns how many were placed. */
      autoPlan: () => {
        const loads = Object.fromEntries(sprints.map((sp) => [sp.id, sp.load]));
        const map = {};
        for (const h of [...goes.filter((x) => !SPRINTS.some((sp) => sp.id === state.planned[x.id]))].sort((a, b) => scores[b.id].perDay - scores[a.id].perDay)) {
          const sp = sprints.find((x) => loads[x.id] + daysOf(h) <= x.capacity);
          if (sp) { map[h.id] = sp.id; loads[sp.id] += daysOf(h); }
        }
        const n = Object.keys(map).length;
        if (n) patchLog(`Распределил автоматически гипотезы (${n})`, (s) => ({ planned: { ...s.planned, ...map } }));
        return n;
      },
      /** The sprint goes to the task manager: what is in it now is what was sent. */
      syncSprint: (id) => patchLog(`Отправил «${SPRINTS.find((x) => x.id === id)?.name}» в таск-менеджер`, (s) => ({ synced: { ...s.synced, [id]: sprints.find((x) => x.id === id).items.map((h) => h.id).sort().join(',') } })),
      unplan: (id) => patchLog(`Убрал «${nameOf(state, id)}» из спринта`, (s) => { const p = { ...s.planned }; delete p[id]; return { planned: p }; }),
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
