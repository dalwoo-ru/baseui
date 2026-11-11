import { cx, useState, useEffect, useRef } from '../react.js';
import { Field } from '@base-ui/react/field';
import { useControlSize, FIELD_OF_TIER } from '../control-size.js';
import { useFieldValidation, registerField } from '../use-field-validation.js';

/**
 * The shared shell of the fields (Text Input, Select Input, Combobox Input): a box (standard or ghost, medium or small), a floating label,
 * slots for an icon and an action, and a caption or an error. The label, the control and the caption are wired by the Base UI Field
 * (`aria-describedby`, `aria-invalid`, the data attributes of the states). The control itself is passed as `children`.
 * An internal component: it is not part of the public API.
 *
 * An error goes at the first change of the value (`valueKey` is the value as a string or a number): the field stops looking wrong and drops the error text (the caption), whatever the form does.
 * It comes back when the form is submitted again, or when `status` or `caption` change (a new error): the form need not know about it.
 */
/** The docs of the two props every field has (Text Input, Number Input, Select Input, Combobox Input): one text, so a change reaches all of them. The CSS is one place too (`--ft`, `--fl` in components.css). */
export const FIELD_SIZE_DOC = ["'sm' | 'md'", "'md'", 'Size: md is 56px with 16px text, sm is 48px with 14px text'];
export const FIELD_TEXT_DOC = ['14 | 16', null, 'The text size in px, apart from the height (the same prop as the Button has): a 48px field with 16px text. Without it the text follows `size` (or the ControlRow: 16, and 14 in the sm row). An inside label has the size of the text until the field is in focus or has a value, then it is one step smaller'];
/** The label and the placeholder are two things (docs shared by every field). The label names the field: inside (it floats), outside (a title) or off. The placeholder is a hint of what to type. */
export const FIELD_LABEL_DOC = ["'inside' | 'outside' | 'inline' | 'none'", "'inside'", 'Where the label stands: `inside` is in the box and floats (it has the size of the text, and goes up one step smaller when the field is in focus or has a value); `outside` is a semi-bold title above the box; `inline` is the label written in the line of the field, where a placeholder is, with no float: it goes when something is typed (a text `label`; the `placeholder` is not shown then); `none` has no visible label (a string `label` is then the accessible name of the field)'];
/**
 * `inline` is a label that stands where a placeholder does: the field draws it as its placeholder and keeps it as its accessible name, so every field has it from one place.
 * Returns the placement and the placeholder that the field works with (`inline` becomes `none` with the text of the label as the placeholder).
 */
export function inlineLabel(label, labelPlacement, placeholder) {
  if (labelPlacement !== 'inline') return { labelPlacement, placeholder };
  return { labelPlacement: 'none', placeholder: typeof label === 'string' || typeof label === 'number' ? String(label) : placeholder };
}
export const FIELD_PLACEHOLDER_DOC = ['string', null, 'A hint of what to type, apart from the label. With an inside label it shows in gray under the floated label when the field is in focus and empty; with an outside label or none it shows before the focus, and in focus until the first character'];

/**
 * The caption of a field is one prop: a text for every state, or an object by status ({ normal, error, warning, success }), so a field that says one thing at rest and another when it is wrong
 * keeps them in the same place, not in four props. A status without its own text takes `normal`; a node (an element) is a text.
 */
export function pickCaption(caption, status) {
  const plain = caption && typeof caption === 'object' && !caption.$$typeof && Object.getPrototypeOf(caption) === Object.prototype;
  return plain ? caption[status ?? 'normal'] ?? caption.normal : caption;
}

/** The docs of the validation props that every field takes (one text, so a change reaches all of them). */
export const FIELD_VALIDATE_DOC = ['(value) => string | string[] | null | undefined | Promise<string | string[] | null | undefined>', null, 'Checks the value and returns the message (or a list of them) when it is wrong, nothing when it is right. The field shows it in its caption with the status `error`, and a `Form` does not run its `onSubmit` while a field is wrong (the first wrong one gets the focus). A `status` that you set wins over it'];
export const FIELD_VALIDATION_MODE_DOC = ["'onSubmit' | 'onBlur' | 'onChange'", "'onSubmit'", 'When `validate` runs: `onSubmit` at the submit of the form, `onBlur` when the focus leaves the field, `onChange` on every change; after the first run every change is checked again'];
export const FIELD_VALIDATION_DEBOUNCE_DOC = ['number', '0', 'Milliseconds to wait between two runs of `validate` while the person types (the mode `onChange`)'];

/** The form props of every control (name, form, id, required, readOnly...): one text. They go to the Base UI control, which brings the hidden input of a native form. */
export const CONTROL_FORM_DOC = {
  name: ['string', null, 'The name of the control in the data of a form (and the key of its server error in `Form errors`)', 'Value'],
  form: ['string', null, 'The id of the form that owns the control, when it stands outside of it', 'Value'],
  id: ['string', null, 'The id of the hidden input', 'Other'],
  inputRef: ['Ref<HTMLInputElement>', null, 'Ref to the hidden input', 'Other'],
};
/**
 * The state of a control that is not a field (a checkbox, a switch, a group, a slider) in the words of the fields: `status="error"` and a `caption` (one text, or an object by status).
 * `own` is the message of its `validate`. Returns whether it is in error and the text to show under it.
 */
export function controlNote({ status, caption, own }) {
  const isError = !!own || status === 'error';
  return { isError, text: own ?? pickCaption(caption, isError ? 'error' : undefined) };
}
export const CONTROL_STATE_DOC = {
  status: ["'error'", null, 'The state of the control: `error` marks it invalid for a screen reader and shows the caption as an error (there is no outline: only the text). `validate` sets it by itself', 'State'],
  caption: ['ReactNode | { normal?: ReactNode; error?: ReactNode }', null, 'The text under the control: one text, or an object by status (`{ normal: "You can change it later", error: "Choose one" }`). It is the same prop as the caption of a field', 'State'],
};
export const CONTROL_VALIDATE_DOC = {
  validate: [...FIELD_VALIDATE_DOC, 'State'],
  validationMode: [...FIELD_VALIDATION_MODE_DOC, 'State'],
  validationDebounceTime: [...FIELD_VALIDATION_DEBOUNCE_DOC, 'State'],
};

export function FieldShell({
  variant = 'standard',
  size: sizeProp,
  textSize,
  control = 'text',
  label,
  labelId,
  labelPlacement = 'inside',
  caption,
  captionId,
  status,
  disabled = false,
  loading = false,
  multiline = false,
  multiple = false,
  startIcon,
  trailing,
  focusRef,
  cellRef,
  valueKey,
  value,
  validate,
  validationMode,
  validationDebounceTime,
  name,
  children,
  onBlur,
  className,
}) {
  const row = useControlSize();
  const size = sizeProp ?? (row ? FIELD_OF_TIER[row] : undefined) ?? 'md';
  // the error of `validate` (the field checks its own value); a `status` that the page sets wins over it
  const check = useFieldValidation({ validate, mode: validationMode, debounce: validationDebounceTime, value: value ?? valueKey, valueKey, disabled: disabled || loading, name });
  const ownError = status === undefined ? check.error : null;
  // the caption is one prop: a text, or an object by status; the field picks the text of its status
  const text = pickCaption(caption, status);
  // an error of the page goes at the first change of the value, and comes back with a new error (status or caption change) or with the next submit of the form
  const [seen, setSeen] = useState({ valueKey, status, text });
  const [dismissed, setDismissed] = useState(false);
  if (seen.valueKey !== valueKey || seen.status !== status || seen.text !== text) {
    setSeen({ valueKey, status, text });
    if (seen.status !== status || seen.text !== text) setDismissed(false);
    else if (status === 'error') setDismissed(true);
  }
  const root = useRef(null);
  const checkRef = useRef(check);
  checkRef.current = check;
  useEffect(() => {
    const form = root.current?.closest('form');
    if (!form) return undefined;
    const again = () => setDismissed(false);
    form.addEventListener('submit', again);
    const forget = registerField(form, { el: root.current, name, has: () => !!validate, check: () => checkRef.current.check() });
    return () => { form.removeEventListener('submit', again); forget(); };
  }, [!!validate, name]);   // eslint-disable-line react-hooks/exhaustive-deps
  const shownStatus = ownError ? 'error' : dismissed ? undefined : status;
  const shownText = ownError ?? text;
  const outside = labelPlacement === 'outside' && !!label;
  const inside = labelPlacement === 'inside' && !!label;
  const hasCaption = !loading && !!shownText && !(dismissed && status === 'error' && !ownError);
  return (
    <Field.Root
      data-slot="textinput"
      data-variant={variant}
      data-size={size}
      data-text={textSize}
      className={cx(
        'bui-field',
        `bui-field__${variant}`,
        `bui-field__${size === 'sm' ? 'small' : 'medium'}`,
        multiline && 'bui-field__multiline',
        disabled && 'bui-field__disabled',
        loading && 'bui-field__loading',
        className,
      )}
      data-control={control}
      data-float={inside ? 'floating' : 'none'}
      data-label={outside ? 'outside' : labelPlacement === 'none' ? 'none' : undefined}
      data-multiple={multiple || undefined}
      ref={root}
      data-status={shownStatus}
      disabled={disabled || loading}
      invalid={shownStatus === 'error'}
      aria-busy={loading || undefined}
      onBlur={(e) => { if (!e.currentTarget.contains(/** @type {Node | null} */ (e.relatedTarget))) check.blur(); }}
    >
      {outside && (
        <Field.Label id={labelId} data-slot="textinput-title" className="bui-field__title">
          {label}
        </Field.Label>
      )}
      <span
        ref={cellRef}
        data-slot="textinput-cell"
        className="bui-field__cell"
        onBlur={onBlur}
        onMouseDown={
          focusRef
            ? (e) => {
                const el = focusRef.current;
                if (e.target === el || /** @type {Element} */ (e.target).closest('button')) return;
                e.preventDefault();
                el?.focus();
              }
            : undefined
        }
        onClick={
          focusRef
            ? (e) => {
                if (!(/** @type {Element} */ (e.target)).closest('button')) focusRef.current?.focus();
              }
            : undefined
        }
      >
        {startIcon && (
          <span data-slot="textinput-icon" className="bui-field__icon">
            {startIcon}
          </span>
        )}
        <span data-slot="textinput-inner" className="bui-field__inner">
          {inside && (
            <Field.Label id={labelId} data-slot="textinput-label" className="bui-field__label">
              {label}
            </Field.Label>
          )}
          {children}
        </span>
        {trailing && (
          <span data-slot="textinput-action" className="bui-field__action">
            {trailing}
          </span>
        )}
      </span>
      {hasCaption && (
        <Field.Description
          id={captionId}
          data-slot="textinput-caption"
          className="bui-field__caption"
          data-test={shownStatus === 'error' ? 'inputError' : undefined}
        >
          {shownText}
        </Field.Description>
      )}
    </Field.Root>
  );
}
