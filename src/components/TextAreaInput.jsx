import { cx, useState, useRef, useCallback } from '../react.js';
import { Input } from '@base-ui/react/input';
import { FieldShell, inlineLabel, FIELD_SIZE_DOC, FIELD_TEXT_DOC, FIELD_LABEL_DOC, FIELD_PLACEHOLDER_DOC, FIELD_VALIDATE_DOC, FIELD_VALIDATION_MODE_DOC, FIELD_VALIDATION_DEBOUNCE_DOC } from './FieldShell.jsx';
import { describe } from '../doc.js';

/**
 * A text field of several lines (the name is shadcn's): the Base UI Input rendered as a `textarea` in the shared field shell, so it has the same box, label, placeholder, caption and states as the
 * Text Input. By default it grows with its text, from `minRows` to `maxRows`, then it scrolls. Without a visible `label` give it a name with `aria-label`
 * (or a string `label` with `labelPlacement="none"`).
 */
export function TextAreaInput({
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
  minRows = 3,
  maxRows,
  resize = 'auto',
  startIcon,
  action,
  className,
  ref,
  value,
  defaultValue,
  onChange,
  onValueChange,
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
  const control = useRef(null);
  const setRef = useCallback(
    (el) => {
      control.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    },
    [ref],
  );
  const ariaLabel = rest['aria-label'] ?? (labelPlacement === 'none' && typeof label === 'string' ? label : undefined);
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
      name={rest.name}
      disabled={disabled}
      loading={loading}
      multiline
      startIcon={startIcon}
      trailing={action}
      focusRef={control}
      valueKey={String(current ?? '')}
      className={cx(className)}
    >
      <Input {...props} render={<textarea rows={minRows} data-resize={resize} style={{ '--tf-min-rows': minRows, ...(maxRows && { '--tf-max-rows': maxRows }) }} />} />
    </FieldShell>
  );
}
describe(TextAreaInput, 'A text field of several lines (the name is shadcn’s), in the same shell as the Text Input: the same box, label, placeholder, caption and states. It grows with its text, from `minRows` to `maxRows`', {
  variant: ["'standard' | 'ghost'", "'standard'", 'Visual variant: `standard` has a background (the main one), `ghost` has none (a chat, a toolbar)'],
  size: FIELD_SIZE_DOC,
  textSize: FIELD_TEXT_DOC,
  label: ['ReactNode', null, 'The name of the field; see `labelPlacement`'],
  labelPlacement: FIELD_LABEL_DOC,
  placeholder: FIELD_PLACEHOLDER_DOC,
  caption: ['ReactNode', null, 'The only text under the field: a gray hint, and with `status` a colored message'],
  status: ["'error' | 'warning' | 'success'", null, 'Validation status: `error` is a red outline and caption plus `aria-invalid`; `warning` is amber; `success` is green'],
  loading: ['boolean', 'false', 'Loading state: a skeleton instead of the content, input is blocked'],
  minRows: ['number', '3', 'The number of rows the field has when it is empty (and the least it has)'],
  maxRows: ['number', null, 'The most rows the field grows to; then it scrolls. Without it the field grows with its text'],
  startIcon: ['ReactNode', null, 'Icon at the start of the field (24px)'],
  action: ['ReactNode', null, 'A custom action at the end of the field (a button): it stands at the bottom corner when the field grows'],
  resize: ["'auto' | 'vertical' | 'none'", "'auto'", 'How the height is set: `auto` grows with the text; `vertical` is `minRows` high with a handle to drag its height; `none` is `minRows` high and fixed (it scrolls)'],
  value: ['string', null, 'Value (controlled)'],
  defaultValue: ['string', null, 'Initial value (uncontrolled)'],
  onChange: ['(event) => void', null, 'Called on every change'],
  onValueChange: ['(value: string, details: { reason: string; event: Event }) => void', null, 'Called with the new value on every change, as the other fields do'],
  validate: FIELD_VALIDATE_DOC,
  validationMode: FIELD_VALIDATION_MODE_DOC,
  validationDebounceTime: FIELD_VALIDATION_DEBOUNCE_DOC,
  disabled: ['boolean', 'false', 'Disabled state'],
  className: ['string', null, 'Extra class on the outer wrapper (merged)'],
  ref: ['Ref<HTMLTextAreaElement>', null, 'Ref to the textarea itself'],
});
