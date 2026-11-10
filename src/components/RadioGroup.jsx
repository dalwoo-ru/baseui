import { cx, useId, useState } from '../react.js';
import { useControlValidation } from '../use-field-validation.js';
import { pickCaption, CONTROL_FORM_DOC, CONTROL_VALIDATE_DOC } from './FieldShell.jsx';
import { RadioGroup as BaseRadioGroup } from '@base-ui/react/radio-group';
import { Radio } from './Radio.jsx';
import { SIZE_DOC, MOTION_DOC } from './Checkbox.jsx';
import { describe } from '../doc.js';

/** A group of radio buttons on top of the Base UI RadioGroup: the value is the `value` of the selected option. */
export function RadioGroup({ title, options, caption, error: errorProp, size = 'md', motion, className, ref, value, defaultValue, onValueChange, validate, validationMode, validationDebounceTime, ...rest }) {
  const titleId = useId();
  const [inner, setInner] = useState(defaultValue ?? null);
  const current = value === undefined ? inner : value;
  const check = useControlValidation({ validate, validationMode, validationDebounceTime, value: current, disabled: rest.disabled, name: rest.name });
  const error = errorProp ?? check.error;
  const note = pickCaption(caption, error ? 'error' : undefined);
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
        onValueChange={(v) => { if (value === undefined) setInner(v); onValueChange?.(v); }}
        aria-labelledby={title ? titleId : undefined}
        {...rest}
      >
        {options.map((o) => (
          <Radio key={o.value} value={o.value} label={o.label} disabled={o.disabled} size={size} motion={motion} />
        ))}
      </BaseRadioGroup>
      {error ? (
        <span className="bui-radio-group__error" data-test="inputError">
          {error}
        </span>
      ) : (
        note && <span className="bui-radio-group__caption">{note}</span>
      )}
    </div>
  );
}
describe(
  RadioGroup,
  'A group of radio buttons: the value is the `value` of the selected option. The error is a message under the group; the circles do not turn red',
  {
    title: ['ReactNode', null, 'Group title'],
    options: ['Array<{ value: string; label: ReactNode; disabled?: boolean }>', null, 'The radio buttons of the group'],
    value: ['string | null', null, 'Selected value (controlled); null means nothing is selected'],
    defaultValue: ['string', null, 'Initial value (uncontrolled)'],
    onValueChange: ['(value: string) => void', null, 'Called with the value of the selected option'],
    caption: ['ReactNode | { normal?: ReactNode; error?: ReactNode }', null, 'Caption under the group: one text, or an object by status (`error` is shown while the group has an error)'],
    error: ['ReactNode', null, 'Error text under the group (replaces the caption). The circles do not turn red: only the message. The message of `validate` shows in the same place'],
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
