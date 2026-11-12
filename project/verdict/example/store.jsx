import { createContext, useContext, useMemo, useCallback } from '../../../src/react.js';
import { useStored } from './util.js';
import { HYPOTHESES, PAST_DECISION, REQUESTS } from './data.js';
import { DEFAULTS, scoreAll, bestPlan, stability, rank, totals, snapshotOf, suggestions } from './core.js';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);
const KEY = 'baseui-verdict';
const initial = () => ({
  edits: {},          // the assumptions the team changed, by id of a hypothesis: { value, confidence }
  custom: [],         // the hypotheses the team added
  removed: [],        // the ids of the hypotheses taken off the list
  plan: [],           // the ids that are in the plan of the week
  compare: [],        // the ids that are put side by side
  sortedIds: [],      // the new requests the AI has sorted
  linked: {},         // request id -> the id of the hypothesis it was attached to
  capacity: DEFAULTS.capacity,
  demandWeight: DEFAULTS.demandWeight,
  decisions: [PAST_DECISION],
  theme: 'light',
});

/** The workspace of the team: the hypotheses with their assumptions, the plan of the week, the comparison and the log of decisions. It is kept in the browser. */
export function StoreProvider({ children }) {
  const [state, setState] = useStored(KEY, initial);
  const patch = useCallback((fn) => setState((s) => ({ ...s, ...fn(s) })), [setState]);
  const api = useMemo(() => {
    const hyps = [...HYPOTHESES.filter((h) => !state.removed.includes(h.id)), ...state.custom].map((h) => ({ ...h, ...(state.edits[h.id] || {}) }));
    const weights = { demandWeight: state.demandWeight };
    const scores = scoreAll(hyps, weights);
    // a plan keeps only what is still on the list
    const plan = state.plan.filter((id) => hyps.some((h) => h.id === id));
    const best = bestPlan(hyps, scores, state.capacity);
    return {
      ...state, hyps, weights, scores, plan,
      compare: state.compare.filter((id) => hyps.some((h) => h.id === id)),
      best,
      requests: REQUESTS.map((r) => ({ ...r, sorted: !r.fresh || state.sortedIds.includes(r.id), hypothesis: state.linked[r.id] || null })),
      suggestions: suggestions(REQUESTS, (r) => !r.fresh || state.sortedIds.includes(r.id), state.linked),
      linkedTo: (id) => REQUESTS.filter((r) => state.linked[r.id] === id),
      stability: stability(hyps, weights, state.capacity, best.ids),
      planStability: stability(hyps, weights, state.capacity, plan),
      planTotals: totals(plan, hyps, scores),
      byId: (id) => hyps.find((h) => h.id === id),
      order: (sort) => rank(hyps, scores, sort),
      snapshot: () => snapshotOf(hyps, scores),

      sortNew: () => patch((s) => ({ sortedIds: REQUESTS.filter((r) => r.fresh).map((r) => r.id) })),
      /** Attach requests to a hypothesis; with `count` the number of its requests grows by them. */
      attachRequests: (ids, hypothesisId, { count = false } = {}) => patch((s) => {
        const linked = { ...s.linked, ...Object.fromEntries(ids.map((id) => [id, hypothesisId])) };
        if (!count) return { linked };
        const base = [...HYPOTHESES, ...s.custom].find((h) => h.id === hypothesisId);
        const now = { ...(base || {}), ...(s.edits[hypothesisId] || {}) };
        return { linked, edits: { ...s.edits, [hypothesisId]: { ...(s.edits[hypothesisId] || {}), requests: (now.requests ?? 0) + ids.length } } };
      }),
      togglePlan: (id) => patch((s) => ({ plan: s.plan.includes(id) ? s.plan.filter((x) => x !== id) : [...s.plan, id] })),
      setPlan: (ids) => patch(() => ({ plan: ids })),
      toggleCompare: (id) => patch((s) => ({ compare: s.compare.includes(id) ? s.compare.filter((x) => x !== id) : s.compare.length >= 4 ? s.compare : [...s.compare, id] })),
      setCompare: (ids) => patch(() => ({ compare: ids })),
      setAssumption: (id, change) => patch((s) => ({ edits: { ...s.edits, [id]: { ...(s.edits[id] || {}), ...change } } })),
      resetAssumptions: (id) => patch((s) => { const edits = { ...s.edits }; delete edits[id]; return { edits }; }),
      setCapacity: (capacity) => patch(() => ({ capacity: Math.max(0.5, Math.min(30, Number(capacity) || DEFAULTS.capacity)) })),
      setDemandWeight: (demandWeight) => patch(() => ({ demandWeight })),
      addHypothesis: (h) => {
        const id = `c${Date.now().toString(36)}`;
        patch((s) => ({ custom: [...s.custom, { id, kind: 'Своя', what: '', evidence: '', why: '', sure: '', risk: '', ...h }] }));
        return id;
      },
      removeHypothesis: (id) => patch((s) => (s.custom.some((h) => h.id === id)
        ? { custom: s.custom.filter((h) => h.id !== id), plan: s.plan.filter((x) => x !== id), compare: s.compare.filter((x) => x !== id) }
        : { removed: [...s.removed, id], plan: s.plan.filter((x) => x !== id), compare: s.compare.filter((x) => x !== id) })),
      restoreHypotheses: () => patch(() => ({ removed: [] })),
      commitDecision: (decision) => {
        const record = { id: `d${Date.now().toString(36)}`, at: new Date().toISOString(), outcome: 'open', note: '', ...decision };
        patch((s) => ({ decisions: [record, ...s.decisions], plan: [] }));
        return record;
      },
      setOutcome: (id, outcome, note) => patch((s) => ({ decisions: s.decisions.map((d) => (d.id === id ? { ...d, outcome, ...(note !== undefined ? { note } : {}) } : d)) })),
      removeDecision: (id) => patch((s) => ({ decisions: s.decisions.filter((d) => d.id !== id) })),
      setTheme: (theme) => patch(() => ({ theme })),
      reset: () => setState(initial()),
    };
  }, [state, patch, setState]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
