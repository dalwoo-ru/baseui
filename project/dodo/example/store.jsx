// The state of the example: the cart (kept in the browser, so a reload does not empty it) and whether its dialog is open.
import { createContext, useContext, useState, useEffect, useMemo } from '../../../src/react.js';
import { add, setQty, count, total } from './cart-core.js';

const KEY = 'baseui-dodo';
const Ctx = createContext(null);
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(load);
  const [open, setOpen] = useState(false);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* a browser without storage keeps the cart in memory */ } }, [cart]);
  const api = useMemo(() => ({
    cart, open, setOpen,
    count: count(cart), total: total(cart),
    add: (line) => setCart((c) => add(c, line)),
    setQty: (key, qty) => setCart((c) => setQty(c, key, qty)),
    clear: () => setCart([]),
  }), [cart, open]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
export const useStore = () => useContext(Ctx);
