// Single access point for React and shared helpers of baseui components.
import * as ReactModule from 'react';

// react comes from the page: an import map in the documentation site, node_modules in an application (never a second copy)
const Interop = /** @type {any} */ (ReactModule);
export const React = Interop.default && Interop.default.createElement ? Interop.default : ReactModule;
export const h = React.createElement;
export const {
  Children, Fragment, cloneElement, createContext, forwardRef, isValidElement, memo, useCallback, useDeferredValue, useContext, useEffect, useId, useLayoutEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore,
} = React;

/** Join class names: cx('a', cond && 'b') */
export const cx = (...parts) => parts.filter(Boolean).join(' ');

/**
 * Controlled / uncontrolled state: value + defaultValue + onChange.
 * Convention for all baseui components: `value`, `defaultValue`, `onValueChange`.
 */
/** The second argument of a change callback: why the value changed, and the event when there is one. */
export const changeDetails = (reason = 'none', event) => ({ reason, event });

export function useControllable(value, defaultValue, onChange) {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  // every change callback of the system is `(value, details)`: details say why (`reason`) and carry the event when there is one
  const set = useCallback((next, details) => {
    if (!controlled) setInner(next);
    if (onChange) onChange(next, details && typeof details === 'object' && 'reason' in details ? details : changeDetails());
  }, [controlled, onChange]);
  return [current, set];
}
