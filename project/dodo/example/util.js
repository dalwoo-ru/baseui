import { useState, useEffect } from '../../../src/react.js';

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

/** A small hash router: #/product/abc → { path: '/product/abc', parts: ['product', 'abc'] }. */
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
