// The validation of a field, in the same words as Base UI's Field (`validate`, `validationMode`, `validationDebounceTime`), so a page writes
// `<TextInput validate={(v) => !v.includes('@') && 'Enter an email'} />` and the field shows the error itself, in its caption, with the status `error`.
//
//   validate(value)           returns a message, a list of messages, or nothing (`null`, `undefined`, `false`, `''`, `[]`) when the value is right; it may be async
//   validationMode            'onSubmit' (default): at the submit of the form, and on every change after that; 'onBlur': when the focus leaves the field, and on every change after that;
//                             'onChange': on every change
//   validationDebounceTime    ms to wait between two runs of `validate` in the mode `onChange`
//
// The field also tells its form (`Form`, see registerField) so that a submit validates every field, the first wrong one gets the focus, and the submit handler runs only when all are right.
import { useState, useRef, useEffect, useCallback, createContext, useContext } from './react.js';

/** What a `Form` tells its fields: the errors of the server by `name` of a field (`errors`), and the `validationMode` of the form (a field's own wins). */
export const FormContext = createContext(/** @type {{ errors?: Record<string, any>, mode?: string }} */ ({}));

/** The messages a `validate` gave, as one text (or null when the value is right). */
export const messageOf = (result) => {
  const list = [].concat(result ?? []).filter((m) => typeof m === 'string' && m !== '');
  return list.length ? list.join(' ') : null;
};

/**
 * @param {{ validate?: (value: any) => any, mode?: 'onSubmit' | 'onBlur' | 'onChange', debounce?: number, value: any, valueKey: string, disabled?: boolean, name?: string }} o
 * @returns {{ error: string | null, blur: () => void, check: () => Promise<boolean> }}
 */
export function useFieldValidation({ validate, mode: modeProp, debounce = 0, value, valueKey, disabled = false, name }) {
  const form = useContext(FormContext);
  const mode = modeProp ?? form.mode ?? 'onSubmit';
  const [error, setError] = useState(/** @type {string | null} */ (null));
  const latest = useRef({ validate, value, disabled });
  latest.current = { validate, value, disabled };
  const armed = useRef(false);   // validation has started: from now on every change is checked again
  const turn = useRef(0);        // the newest run wins (an async validate that answers late is dropped)
  const timer = useRef(/** @type {any} */ (null));
  const first = useRef(true);

  const run = async () => {
    const { validate: fn, value: v, disabled: off } = latest.current;
    const mine = ++turn.current;
    if (!fn || off) { setError(null); return true; }
    let message = null;
    try { message = messageOf(await fn(v)); } catch { message = null; }
    if (mine === turn.current) setError(message);
    return !message;
  };

  useEffect(() => {
    if (first.current) { first.current = false; return undefined; }
    if (!latest.current.validate) { setError(null); return undefined; }
    if (mode === 'onChange') armed.current = true;
    if (!armed.current) return undefined;
    clearTimeout(timer.current);
    if (mode === 'onChange' && debounce > 0) timer.current = setTimeout(run, debounce);
    else run();
    return () => clearTimeout(timer.current);
  }, [valueKey]);   // eslint-disable-line react-hooks/exhaustive-deps

  // the errors of the server (`Form errors`, by the `name` of the field) show until the value is changed
  const serverText = name ? messageOf(form.errors?.[name]) : null;
  const served = useRef({ errors: /** @type {any} */ (null), key: valueKey });
  if (served.current.errors !== form.errors) served.current = { errors: form.errors, key: valueKey };
  const serverShown = serverText && served.current.key === valueKey ? serverText : null;
  return {
    error: (validate ? error : null) ?? serverShown,
    blur: () => { if (mode === 'onBlur') { armed.current = true; run(); } },
    /** The check of a submit: validates now, and keeps checking on every change. */
    check: () => { armed.current = true; return run(); },
  };
}

/**
 * The validation of a control that is not drawn by the field shell (a checkbox, a switch, a group of radios, a slider): the same rules as a field.
 * Put `ref` and `onBlur` on its outer element. Returns the message to show (or null).
 */
export function useControlValidation({ validate, validationMode, validationDebounceTime, value, disabled, name }) {
  const check = useFieldValidation({ validate, mode: validationMode, debounce: validationDebounceTime, value, valueKey: JSON.stringify(value ?? null), disabled, name });
  const [el, setEl] = useState(/** @type {HTMLElement | null} */ (null));
  const latest = useRef(check);
  latest.current = check;
  const has = !!validate;
  useEffect(() => {
    const form = el?.closest('form');
    if (!form || !el) return undefined;
    return registerField(form, { el, name, has: () => has, check: () => latest.current.check() });
  }, [el, has, name]);
  const onBlur = useCallback((e) => { if (!e.currentTarget.contains(e.relatedTarget)) latest.current.blur(); }, []);
  return { error: check.error, ref: setEl, onBlur };
}

/** Lets a form find its fields: `form.__buiFields` is a set of { el, name?, has(), check() }; `Form` reads it at submit. Returns the function that takes the field out again. */
export function registerField(form, entry) {
  const set = (form.__buiFields ||= new Set());
  set.add(entry);
  return () => set.delete(entry);
}
