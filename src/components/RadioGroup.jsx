import { cx, useId, useState } from '../react.js';
import { useControlValidation } from '../use-field-validation.js';
import { controlNote, CONTROL_FORM_DOC, CONTROL_VALIDATE_DOC, CONTROL_STATE_DOC } from './FieldShell.jsx';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { Radio } from './Radio.jsx';
import { SIZE_DOC, MOTION_DOC } from './Checkbox.jsx';
import { describe } from '../doc.js';

/** A group of radio buttons on top of the Base UI RadioGroup: the value is the `value` of the selected option. */
export function RadioGroup({ title, options, caption, status, size = 'md', motion, className, ref, value, defaultValue, onValueChange, validate, validationMode, validationDebounceTime, ...rest }) {
  const titleId = useId();
  const [inner, setInner] = useState(defaultValue ?? null);
  const current = value === undefined ? inner : value;
  const check = useControlValidation({ validate, validationMode, validationDebounceTime, value: current, disabled: rest.disabled, name: rest.name });
  const note = controlNote({ status, caption, own: check.error });
  return (
    <div ref={check.ref} onBlur={check.onBlur} className={cx('bui-radio-group__field', size === 'sm' && 'bui-check--sm', className)}>
      {title && (
        <div id={titleId} className="bui-radio-group__title">
          {title}
        </div>
      )}
      <BaseRadioGroup
        ref={ref}
        data-size={size}
        data-motion={motion}
        className="bui-radio-group__list"
        value={current}
        onValueChange={(v, details) => { if (value === undefined) setInner(v); onValueChange?.(v, details); }}
        aria-labelledby={title ? titleId : undefined}
        {...rest}
      >
        {options.map((o) => (
          <Radio key={o.value} value={o.value} label={o.label} disabled={o.disabled} size={size} motion={motion} />
        ))}
      </BaseRadioGroup>
      {note.text && (note.isError ? (
        <span className="bui-radio-group__error" data-test="inputError">
          {note.text}
        </span>
      ) : (
        <span className="bui-radio-group__caption">{note.text}</span>
      ))}
    </div>
  );
}
describe(
  RadioGroup,
  'A group of radio buttons: the value is the `value` of the selected option. An error is a message under the group (`status="error"` and a `caption`); the circles do not turn red',
  {
    title: ['ReactNode', null, 'Group title'],
    options: ['Array<{ value: string; label: ReactNode; disabled?: boolean }>', null, 'The radio buttons of the group'],
    value: ['string | null', null, 'Selected value (controlled); null means nothing is selected'],
    defaultValue: ['string', null, 'Initial value (uncontrolled)'],
    onValueChange: ['(value: string, details: { reason: string; event?: Event }) => void', null, 'Called with the value of the selected option'],
    ...CONTROL_STATE_DOC,
    readOnly: ['boolean', 'false', 'Prevents choosing another radio'],
    required: ['boolean', 'false', 'A radio must be chosen before the form is sent'],
    size: ["'sm' | 'md'", "'md'", SIZE_DOC],
    motion: ["'off' | 'basic' | 'enhanced'", 'theme', MOTION_DOC],
    disabled: ['boolean', 'false', 'Disables every radio of the group'],
    ...CONTROL_FORM_DOC,
    ...CONTROL_VALIDATE_DOC,
    className: ['string', null, 'Extra class on the wrapper (merged)'],
    ref: ['Ref<HTMLDivElement>', null, 'Ref to the group (`<div role="radiogroup">`)'],
  },
);
