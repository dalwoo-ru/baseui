import { FIELD_TEXT_DOC } from './FieldShell.jsx';
import { useControllable, useId, useState, useRef } from '../react.js';
import { formatNumber, FORMAT_DOC, LOCALE_DOC } from '../number-format.js';
import { TextInput } from './TextInput.jsx';
import { Icon } from './Icon.jsx';
import { describe } from '../doc.js';

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export function NumberInput({ value, defaultValue, onValueChange, onValueCommitted, min = -Infinity, max = Infinity, step = 1, smallStep = 0.1, largeStep = 10, format, locale, label, size, disabled = false, loading = false, readOnly = false, validate, name, ...rest }) {
  const [v, setV] = useControllable(value, defaultValue ?? '', onValueChange);
  const [focused, setFocused] = useState(false);
  const atFocus = useRef(v);
  const labelId = useId();
  // a step: the usual one, a small one with Alt, a large one with Shift or Page Up and Page Down; the sum is rounded, so 0.1 + 0.2 is 0.3
  const bump = (d, amount = step) => {
    const next = clamp(Number(((Number(v) || 0) + d * amount).toFixed(10)), min, max);
    setV(next);
    return next;
  };
  // the buttons are part of the field: they follow its disabled, loading and read-only states
  const frozen = disabled || loading || readOnly;
  const button = (iconName, text, d, off, side) => (
    <span data-slot="stepper-btns" className={`bui-stepper-btns bui-stepper-btns--${side}`}>
      <button type="button" aria-label={text} tabIndex={-1} onClick={() => { const next = bump(d); onValueCommitted?.(next); }} disabled={frozen || off}>
        <Icon name={iconName} size={24} weight={2} />
      </button>
    </span>
  );
  // out of focus the number is written for a person (`format`: a currency, a percent, a unit); in focus it is the plain number, to edit
  const formatted = (format || locale) && !focused && v !== '' && v !== '-';
  const field = (
    <>
      <TextInput
        aria-labelledby={label ? labelId : undefined}
        size={size}
        disabled={disabled}
        loading={loading}
        readOnly={readOnly}
        inputMode="decimal"
        value={formatted ? formatNumber(v, format, locale) : String(v)}
        startIcon={button('Minus', 'Decrease', -1, Number(v) <= min, 'start')}
        action={button('Plus', 'Increase', 1, Number(v) >= max, 'end')}
        className="bui-number"
        // the page's `validate` gets the number (or null while the field is empty), not the text of the field
        validate={validate && (() => validate(v === '' || v === '-' ? null : Number(v)))}
        // with a format the text of the field is not the value: a hidden input carries the number to the form
        name={format || locale ? undefined : name}
        fieldName={name}
        onChange={(e) => {
          const raw = e.target.value;
          setV(raw === '' || raw === '-' ? raw : Number.isNaN(Number(raw)) ? v : clamp(Number(raw), min, max));
        }}
        onFocus={() => { atFocus.current = v; setFocused(true); }}
        onBlur={() => { setFocused(false); if (atFocus.current !== v) onValueCommitted?.(v === '' || v === '-' ? null : Number(v)); }}
        onKeyDown={(e) => {
          if (frozen) return;
          const amount = e.shiftKey ? largeStep : e.altKey ? smallStep : step;
          const to = e.key === 'ArrowUp' ? bump(1, amount) : e.key === 'ArrowDown' ? bump(-1, amount) : e.key === 'PageUp' ? bump(1, largeStep) : e.key === 'PageDown' ? bump(-1, largeStep)
            : e.key === 'Home' && Number.isFinite(min) ? (setV(min), min) : e.key === 'End' && Number.isFinite(max) ? (setV(max), max) : undefined;
          if (to !== undefined) e.preventDefault();
        }}
        {...rest}
      />
      {(format || locale) && name && <input type="hidden" name={name} value={v === '-' ? '' : v} />}
    </>
  );
  if (!label) return field;
  // the label is outside of the field, above it, semi-bold; the field hugs its content
  return (
    <span data-slot="number-input" className={`bui-number-row${size === 'sm' ? ' bui-number-row--sm' : ''}`}>
      <span id={labelId} className="bui-number-row__label">
        {label}
      </span>
      {field}
    </span>
  );
}
describe(NumberInput, 'A text input for numbers: a minus button first, the number in the middle, a plus button last. It takes the props of the Text Input (variant, status, caption, prefix, suffix, labelPlacement, placeholder, size, textSize)', {
  value: ['number | string', null, 'Value'],
  defaultValue: ['number', null, 'Initial value'],
  onValueChange: ['(value: number | string, details: { reason: string; event?: Event }) => void', null, 'Called when the value changes'],
  min: ['number', null, 'Minimum'],
  max: ['number', null, 'Maximum'],
  step: ['number', '1', 'Step of the buttons and of the arrow keys'],
  smallStep: ['number', '0.1', 'Step with Alt held'],
  largeStep: ['number', '10', 'Step with Shift held, and of Page Up and Page Down'],
  format: FORMAT_DOC,
  locale: LOCALE_DOC,
  onValueCommitted: ['(value: number | null) => void', null, 'Called when the change is done: the focus leaves the field with another number, or a button is pressed (`onValueChange` is called on every key)'],
  name: ['string', null, 'The name of the number in the data of a form (with `format` a hidden input carries the plain number)'],
  label: ['string', null, 'Text above the field, outside of it, semi-bold (the field hugs its content). Without it pass `aria-label`'],
  size: ["'sm' | 'md'", null, 'Input size (same as Text Input): the buttons are 36px in md and 32px in sm'],
  textSize: FIELD_TEXT_DOC,
  validate: ['(value: number | null) => string | string[] | null | undefined', null, 'Checks the number (null while the field is empty) and returns the message when it is wrong; the other validation props are those of the Text Input'],
  disabled: ['boolean', 'false', 'Disabled state of the field and of its buttons'],
  loading: ['boolean', 'false', 'Loading state of the field (the buttons are off)'],
  readOnly: ['boolean', 'false', 'The value can be read and copied but not changed: the buttons and the arrow keys are off'],
});
