import { cx, useState, useRef, useCallback } from '../react.js';
import { Input } from '@base-ui/react/input';
import { FieldShell, inlineLabel, FIELD_SIZE_DOC, FIELD_TEXT_DOC, FIELD_LABEL_DOC, FIELD_PLACEHOLDER_DOC, FIELD_VALIDATE_DOC, FIELD_VALIDATION_MODE_DOC, FIELD_VALIDATION_DEBOUNCE_DOC } from './FieldShell.jsx';
import { BuiltinIcon } from '../builtin-icons.jsx';
import { describe } from '../doc.js';

/**
 * A text field: the Base UI Input in the shared field shell. The shell gives the box, the floating label, the caption and the wiring of
 * the label, the control and the caption; the field adds the actions (clear, information, a custom one), a prefix and a suffix.
 * Several lines are the `TextAreaInput`. The label and the placeholder are two things: the label names the field (inside, outside or none), the placeholder is a hint of what to type.
 * Without a visible `label` give the field a name with `aria-label` (or a string `label` with `labelPlacement="none"`).
 */
export function TextInput({
  variant = 'standard',
  size,
  textSize,
  label,
  labelPlacement: labelPlacementProp,
  placeholder: placeholderProp,
  caption,
  status,
  validate,
  validationMode,
  validationDebounceTime,
  loading = false,
  action,
  actionLabel,
  onAction,
  onClear,
  startIcon,
  prefix,
  suffix,
  className,
  ref,
  type = 'text',
  value,
  defaultValue,
  onChange,
  onValueChange,
  fieldName,
  disabled = false,
  ...rest
}) {
  // an inline label is drawn as the placeholder and is the name of the field
  const { labelPlacement, placeholder } = inlineLabel(label, labelPlacementProp, placeholderProp);
  const [inner, setInner] = useState(defaultValue ?? '');
  const current = value !== undefined ? value : inner;
  const change = (e) => {
    if (value === undefined) setInner(e.target.value);
    onChange?.(e);
    onValueChange?.(e.target.value, { reason: 'input-change', event: e });
  };
  // no visible label: a string label is the name of the field for a screen reader
  const ariaLabel = rest['aria-label'] ?? (labelPlacement === 'none' && typeof label === 'string' ? label : undefined);
  // the action at the end of the field: `clear` is the default (it shows while the field is in focus and has a character), unless the field is read-only; `none` has no action,
  // `info` is a button of information, anything else (an element) is a custom action. A password has its visibility toggle in this place
  const kind = action === undefined ? (rest.readOnly ? 'none' : 'clear') : typeof action === 'string' ? action : 'custom';
  const canClear = kind === 'clear';
  const control = useRef(null);
  const setRef = useCallback(
    (el) => {
      control.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );
  // the clear button sets the value the way a user would, so a controlled field and a form see an ordinary input event
  const clear = () => {
    const el = control.current;
    if (el) {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(el, '');
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.focus();
    }
    onClear?.();
  };
  const iconButton = (extra, onClick, icon) => (
    <button type="button" className={cx('bui-input__icon-button', extra)} aria-label={extra === 'bui-input__clear-btn' ? (actionLabel ?? 'Clear') : extra === 'bui-input__info-btn' ? (actionLabel ?? 'More information') : actionLabel} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>
      {icon}
    </button>
  );
  let trailing = null;
  if (canClear) trailing = !disabled && iconButton('bui-input__clear-btn', clear, <BuiltinIcon name="close" size={24} />);
  else if (kind === 'info') trailing = !disabled && iconButton('bui-input__info-btn', onAction, <BuiltinIcon name="info" size={24} />);
  else if (kind === 'custom') trailing = action;
  const props = { ...rest, ...(ariaLabel ? { 'aria-label': ariaLabel } : {}), ...(placeholder ? { placeholder } : {}), value: current, onChange: change, ref: setRef, className: 'bui-input', disabled: disabled || loading };
  return (
    <FieldShell
      variant={variant}
      size={size}
      textSize={textSize}
      control="text"
      label={label}
      labelPlacement={labelPlacement}
      caption={caption}
      status={status}
      validate={validate}
      validationMode={validationMode}
      validationDebounceTime={validationDebounceTime}
      name={fieldName ?? rest.name}
      disabled={disabled}
      loading={loading}
      startIcon={startIcon}
      trailing={trailing}
      focusRef={control}
      valueKey={String(current ?? '')}
      value={current}
      className={cx(suffix && 'bui-input__has-suffix', className)}
    >
      {prefix && <span className="bui-input__affix">{prefix}</span>}
      <Input {...props} type={type} />
      {suffix && <span className="bui-input__affix">{suffix}</span>}
    </FieldShell>
  );
}
describe(TextInput, 'A single-line text field with a floating label, built on the Base UI Input. It is the text field: Number Input, Select Input, Combobox Input, Text Area Input, Search Input and Message Input are made of the same shell, so `size`, `textSize`, the label and the placeholder are the same in all of them. Several lines are the Text Area Input', {
  // Look
  variant: ["'standard' | 'ghost'", "'standard'", 'Visual variant: `standard` has a background (the main one), `ghost` has none (specific scenarios, for example a chat)', 'Look'],
  size: [...FIELD_SIZE_DOC, 'Look'],
  textSize: [...FIELD_TEXT_DOC, 'Look'],
  // Label
  label: ['ReactNode', null, 'The name of the field. Inside it has the size of the text and floats up one step smaller in focus or with a value; see `labelPlacement`. Without a visible label (`labelPlacement="none"`) a string `label` is the accessible name', 'Label'],
  labelPlacement: [...FIELD_LABEL_DOC, 'Label'],
  // Control
  placeholder: [...FIELD_PLACEHOLDER_DOC, 'Control'],
  prefix: ['ReactNode', null, 'Prefix before the value (for example a currency); visible on focus or value', 'Control'],
  suffix: ['ReactNode', null, 'Suffix after the value; visible on focus or value', 'Control'],
  startIcon: ['ReactNode', null, 'Icon at the start of the field (24px)', 'Control'],
  action: [
    "'clear' | 'none' | 'info' | ReactNode",
    "'clear'",
    'The action at the end of the field: `clear` is the × button (it shows while the field is in focus and has a character; the default, but not for a read-only field), `none` has none, `info` is an information button (see `onAction`), an element is a custom action (any icon or button). A password has its own field, the Password Input',
    'Control',
  ],
  actionLabel: ['string', null, 'The accessible name of the built-in action button (clear or info): "Clear" and "More information" by default', 'Control'],
  onAction: ['() => void', null, 'Called when the `info` button is pressed', 'Control'],
  onClear: ['() => void', null, 'Called after the field is cleared with the × button. The field clears the value itself (an ordinary onChange with an empty value fires too)', 'Control'],
  // State
  status: [
    "'error' | 'warning' | 'success'",
    null,
    'Validation status: `error` is a red outline and caption plus `aria-invalid`; `warning` is amber; `success` is green. A field with no status is normal; `disabled` and `loading` are their own props. With `validate` the field sets `error` itself',
    'State',
  ],
  caption: [
    "ReactNode | { normal?: ReactNode; error?: ReactNode; warning?: ReactNode; success?: ReactNode }",
    null,
    'The only text under the field: a gray hint, and with `status` a colored message. One text, or an object by status (`{ normal: "We send the receipt here", error: "Enter an email" }`): the field shows the one of its status, and `normal` where a status has none. There is no caption prop for each status',
    'State',
  ],
  disabled: ['boolean', 'false', 'Disabled state', 'State'],
  loading: ['boolean', 'false', 'Loading state: a skeleton instead of the content, input is blocked', 'State'],
  validate: [...FIELD_VALIDATE_DOC, 'State'],
  validationMode: [...FIELD_VALIDATION_MODE_DOC, 'State'],
  validationDebounceTime: [...FIELD_VALIDATION_DEBOUNCE_DOC, 'State'],
  // Value
  value: ['string', null, 'Value (controlled)', 'Value'],
  defaultValue: ['string', null, 'Initial value (uncontrolled)', 'Value'],
  onValueChange: ['(value: string, details: { reason: string; event: Event }) => void', null, 'Called with the new value on every change, as the other fields do; `details.event` is the event of the input', 'Value'],
  onChange: ['(event) => void', null, 'Called on every change with the event of the input (`onValueChange` gives the value)', 'Value'],
  type: ['string', "'text'", 'Input type. A password is the Password Input, a search the Search Input, a message the Message Input', 'Value'],
  fieldName: ['string', null, '@internal The name of the field for its form when the input itself carries no name (the Number Input with a format)', 'Other'],
  className: ['string', null, 'Extra class on the outer wrapper (merged)', 'Other'],
  ref: ['Ref<HTMLInputElement>', null, 'Ref to the input element itself', 'Other'],
});
