import { cx, useState } from '../react.js';
import { useControlValidation } from '../use-field-validation.js';
import { controlNote, CONTROL_FORM_DOC, CONTROL_VALIDATE_DOC, CONTROL_STATE_DOC } from './FieldShell.jsx';
import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { BuiltinIcon } from '../builtin-icons.jsx';
import { describe } from '../doc.js';

export const SIZE_DOC = 'sm is a 20px control with a 14px label; md is 24px with a 16px label';
export const MOTION_DOC =
  'Animations: off, basic (the state changes at once), or enhanced (the check mark is drawn, the box and the dot pop); by default the Animations setting of the theme';

/**
 * A checkbox: a box and an optional label on top of the Base UI Checkbox, which brings the state (data-checked, data-indeterminate,
 * data-disabled), the keyboard, the hidden input of a form and the field context.
 * If `label` is not set, give the checkbox a name with `aria-label` or `aria-labelledby`.
 */
export function Checkbox({ label, status, caption, size = 'md', motion, className, ref, validate, validationMode, validationDebounceTime, checked, defaultChecked, onCheckedChange, ...rest }) {
  const [inner, setInner] = useState(defaultChecked ?? false);
  const current = checked ?? inner;
  const change = (next, details) => {
    if (checked === undefined) setInner(next);
    onCheckedChange?.(next, details);
  };
  const check = useControlValidation({ validate, validationMode, validationDebounceTime, value: current, disabled: rest.disabled, name: rest.name });
  const note = controlNote({ status, caption, own: check.error });
  return (
    <span ref={check.ref} onBlur={check.onBlur} className={cx('bui-checkbox__field', size === 'sm' && 'bui-check--sm', className)}>
      <label data-slot="checkbox-root" className="bui-checkbox">
        <BaseCheckbox.Root
          ref={ref}
          data-slot="checkbox-box"
          className="bui-checkbox__box"
          aria-invalid={note.isError ? true : undefined}
          data-size={size}
          data-motion={motion}
          checked={current}
          onCheckedChange={change}
          {...rest}
        >
          <BaseCheckbox.Indicator data-slot="checkbox-indicator" className="bui-checkbox__indicator">
            <BuiltinIcon name="check" size={16} strokeWidth={3} />
            <BuiltinIcon name="minus" size={16} strokeWidth={3} />
          </BaseCheckbox.Indicator>
        </BaseCheckbox.Root>
        {label && <span>{label}</span>}
      </label>
      {note.text && (note.isError ? (
        <span className="bui-checkbox__error" data-test="inputError">
          {note.text}
        </span>
      ) : (
        <span className="bui-checkbox__caption">{note.text}</span>
      ))}
    </span>
  );
}
describe(Checkbox, 'A box that turns one option on or off, with an optional label. The caption is text under the box; an error has no outline: only the text', {
  label: ['ReactNode', null, 'Text label to the right of the checkbox. Without it pass `aria-label` or `aria-labelledby`'],
  size: ["'sm' | 'md'", "'md'", SIZE_DOC],
  motion: ["'off' | 'basic' | 'enhanced'", 'theme', MOTION_DOC],
  checked: ['boolean', null, 'Checked state (controlled)'],
  defaultChecked: ['boolean', 'false', 'Initial state (uncontrolled)'],
  onCheckedChange: ['(checked: boolean, event) => void', null, 'Called when the state changes'],
  indeterminate: ['boolean', 'false', 'A mixed state, drawn as a dash'],
  disabled: ['boolean', 'false', 'Disabled state'],
  readOnly: ['boolean', 'false', 'The state cannot be changed'],
  required: ['boolean', 'false', 'Required in a form'],
  value: ['string', null, 'Value submitted when the box is checked'],
  uncheckedValue: ['string', null, 'Value submitted when the box is not checked (nothing is submitted by default)'],
  ...CONTROL_FORM_DOC,
  ...CONTROL_STATE_DOC,
  ...CONTROL_VALIDATE_DOC,
  className: ['string', null, 'Extra class on the wrapper (merged)'],
  ref: ['Ref<HTMLElement>', null, 'Ref to the box (a `span role="checkbox"`)'],
});
