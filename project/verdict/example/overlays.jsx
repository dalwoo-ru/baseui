import { createContext, useContext, useState, useMemo } from '../../../src/react.js';
import { useStore } from './store.jsx';
import { HypothesisDrawer } from './hypothesis.jsx';
import { EditDialog } from './edit-dialog.jsx';
import { DecisionDialog } from './decision-dialog.jsx';

const Ctx = createContext(null);
export const useOverlays = () => useContext(Ctx);

/**
 * The popups that stand over the page: the card of a hypothesis and the dialogs of the card. They do not move the page behind them (they have no address of their own),
 * and they stack: only the top one is open, a new one closes the one under it, and closing the top one opens the one under it again.
 */
export function OverlayProvider({ children }) {
  const [stack, setStack] = useState([]);
  const api = useMemo(() => ({
    stack,
    open: (type, id) => setStack((s) => (s.length && s.at(-1).type === type && s.at(-1).id === id ? s : [...s, { type, id }])),
    close: () => setStack((s) => s.slice(0, -1)),
    closeAll: () => setStack([]),
  }), [stack]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

/** The top popup of the stack. */
export function Overlays() {
  const store = useStore();
  const o = useOverlays();
  const top = o.stack.at(-1);
  if (!top) return null;
  const h = store.byId(top.id);
  if (top.type === 'edit' && h) return <EditDialog key={`edit-${top.id}`} h={h} onClose={o.close} onRemoved={o.closeAll} />;
  if (top.type === 'decide' && h) return <DecisionDialog key={`decide-${top.id}`} h={h} onClose={o.close} />;
  return <HypothesisDrawer key={`hyp-${top.id}`} id={top.id} />;
}
