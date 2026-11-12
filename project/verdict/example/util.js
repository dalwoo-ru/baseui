import { useState, useEffect, useCallback } from '../../../src/react.js';

export const useMedia = (query) => {
  const [on, setOn] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const mq = matchMedia(query);
    const f = () => setOn(mq.matches);
    mq.addEventListener('change', f); f();
    return () => mq.removeEventListener('change', f);
  }, [query]);
  return on;
};

/** A small hash router: #/h/pdf → { path: '/h/pdf', parts: ['h', 'pdf'] }. */
const read = () => {
  const path = (location.hash.replace(/^#/, '') || '/').split('?')[0];
  return { path, parts: path.split('/').filter(Boolean) };
};
export function useRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const f = () => setRoute(read());
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  return route;
}
export const go = (path) => { location.hash = path; };
export const href = (path) => `#${path}`;

/** A state that is kept in the browser (there is no server: the browser is the database of this example). A broken or missing value falls back to `initial()`. */
export function useStored(key, initial) {
  const [state, setState] = useState(() => {
    try { const raw = localStorage.getItem(key); if (raw) return { ...initial(), ...JSON.parse(raw) }; } catch { /* a blocked or broken storage: start fresh */ }
    return initial();
  });
  const set = useCallback((next) => setState((prev) => {
    const value = typeof next === 'function' ? next(prev) : next;
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* the state lives on in memory */ }
    return value;
  }), [key]);
  return [state, set];
}
