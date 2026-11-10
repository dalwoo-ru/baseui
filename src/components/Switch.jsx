import { cx, useState } from '../react.js';
import { useControlValidation } from '../use-field-validation.js';
import { controlNote, CONTROL_FORM_DOC, CONTROL_VALIDATE_DOC, CONTROL_STATE_DOC } from './FieldShell.jsx';
import { Switch as BaseSwitch } from '@base-ui/react/switch';
import { describe } from '../doc.js';

/**
 * A switch: an instant on/off of an independent setting. A track, a thumb and an optional label on top of the Base UI Switch,
 * which brings the state (data-checked, data-disabled), the keyboard, the hidden input of a form and the field context.
 * If `label` is not set, give the switch a name with `aria-label` or `aria-labelledby`.
 */
export function Switch({ label, size = 'md', shape, status, caption, className, ref, validate, validationMode, validationDebounceTime, checked, defaultChecked, onCheckedChange, ...rest }) {
  const [inner, setInner] = useState(defaultChecked ?? false);
  const current = checked ?? inner;
  const change = (next, details) => {
    if (checked === undefined) setInner(next);
    onCheckedChange?.(next, details);
  };
  const check = useControlValidation({ validate, validationMode, validationDebounceTime, value: current, disabled: rest.disabled, name: rest.name });
  const note = controlNote({ status, caption, own: check.error });
  return (
    <span ref={check.ref} onBlur={check.onBlur} data-slot="switch" data-size={size} className={cx('bui-switch__field', shape && `bui-shape-${shape}`, className)}>
      <label data-slot="switch-label" className="bui-switch">
        <BaseSwitch.Root ref={ref} data-slot="switch-track" className="bui-switch__track" aria-invalid={note.isError ? true : undefined} checked={current} onCheckedChange={change} {...rest}>
          <BaseSwitch.Thumb data-slot="switch-thumb" className="bui-switch__thumb" />
        </BaseSwitch.Root>
        {label && <span>{label}</span>}
      </label>
      {note.text && (note.isError ? (
        <span data-slot="switch-error" className="bui-switch__error">
          {note.text}
        </span>
      ) : (
        <span data-slot="switch-caption" className="bui-switch__caption">{note.text}</span>
      ))}
    </span>
  );
}
describe(
  Switch,
  'An instant on/off of an independent setting: a track, a thumb and an optional label. Several switches are independent boolean fields; to choose N of M use a Checkbox Group',
  {
    label: ['ReactNode', null, 'Text label to the right of the switch. Without it pass `aria-label` or `aria-labelledby`'],
    size: ["'sm' | 'md' | 'lg'", "'md'", 'Size: the track is 32×20, 40×24 or 48×28, the thumb a circle 4px from the edge'],
    shape: [
      "'rounded' | 'full'",
      "'full'",
      'full (default) is the classic switch: a full rounded track and a round thumb; rounded gives a rounded rectangle and an oval thumb',
    ],
    checked: ['boolean', null, 'Checked state (controlled)'],
    defaultChecked: ['boolean', 'false', 'Initial state (uncontrolled)'],
    onCheckedChange: ['(checked: boolean, event) => void', null, 'Called when the state changes'],
    disabled: ['boolean', 'false', 'Disabled state'],
    readOnly: ['boolean', 'false', 'The state cannot be changed'],
    required: ['boolean', 'false', 'Required in a form'],
    value: ['string', null, 'Value submitted when the switch is on'],
    uncheckedValue: ['string', null, 'Value submitted when the switch is off (nothing is submitted by default)'],
    ...CONTROL_FORM_DOC,
    ...CONTROL_STATE_DOC,
  ...CONTROL_VALIDATE_DOC,
    className: ['string', null, 'Extra class on the wrapper (merged)'],
    ref: ['Ref<HTMLElement>', null, 'Ref to the track (a `span role="switch"`)'],
  },
);
