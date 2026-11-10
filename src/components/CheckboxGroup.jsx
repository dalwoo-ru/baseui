import { cx, useState, changeDetails } from '../react.js';
import { useControlValidation } from '../use-field-validation.js';
import { controlNote, CONTROL_FORM_DOC, CONTROL_VALIDATE_DOC, CONTROL_STATE_DOC } from './FieldShell.jsx';
import { CheckboxGroup as BaseCheckboxGroup } from '@base-ui/react/checkbox-group';
import { Checkbox, SIZE_DOC, MOTION_DOC } from './Checkbox.jsx';
import { describe } from '../doc.js';

/** A group of checkboxes on top of the Base UI CheckboxGroup: the value is the array of the checked `value`s. */
export function CheckboxGroup({
  title,
  parent,
  options,
  caption,
  status,
  validate,
  validationMode,
  validationDebounceTime,
  size = 'md',
  motion,
  className,
  ref,
  id,
  'data-testid': testId,
  value,
  defaultValue,
  onValueChange,
  onOptionChange,
  ...rest
}) {
  const [inner, setInner] = useState(defaultValue ?? []);
  const current = value ?? inner;
  const change = (next, details) => {
    setInner(next);
    onValueChange?.(next, details ?? changeDetails());
  };
  const check = useControlValidation({ validate, validationMode, validationDebounceTime, value: current, disabled: rest.disabled, name: rest.name });
  const note = controlNote({ status, caption, own: check.error });
  const checked = options.filter((o) => current.includes(o.value)).length;
  const all = checked === options.length;
  return (
    <div ref={check.ref} onBlur={check.onBlur} className={cx('bui-checkbox-group__field', size === 'sm' && 'bui-check--sm', className)} id={id} data-testid={testId}>
      {title && <div className="bui-checkbox-group__title">{title}</div>}
      <BaseCheckboxGroup
        ref={ref}
        data-slot="checkbox-group"
        data-size={size}
        data-motion={motion}
        className="bui-checkbox-group__list"
        value={current}
        onValueChange={change}
        {...rest}
      >
        {parent && (
          <Checkbox
            label={parent}
            size={size}
            motion={motion}
            checked={all}
            indeterminate={!!checked && !all}
            onCheckedChange={(c, details) => change(all ? [] : options.map((o) => o.value), details)}
          />
        )}
        {options.map((o) => (
          <Checkbox
            key={o.value}
            name={o.value}
            label={o.label}
            size={size}
            motion={motion}
            disabled={o.disabled}
            data-testid={o.dataTestId}
            onCheckedChange={(c, details) => onOptionChange?.(o, c, details)}
            className={cx(parent && 'bui-checkbox-group__subgroup')}
          />
        ))}
      </BaseCheckboxGroup>
      {note.text && (note.isError ? (
        <span className="bui-checkbox-group__error" data-test="inputError">
          {note.text}
        </span>
      ) : (
        <span className="bui-checkbox-group__caption">{note.text}</span>
      ))}
    </div>
  );
}
describe(
  CheckboxGroup,
  'A group of checkboxes: the value is an array of the checked `value`s. An error is a message under the group (`status="error"` and a `caption`); the boxes do not turn red',
  {
    title: ['ReactNode', null, 'Group title'],
    options: ['Array<{ value: string; label: ReactNode; disabled?: boolean }>', null, 'The checkboxes of the group'],
    value: ['string[]', null, 'Checked values (controlled)'],
    defaultValue: ['string[]', '[]', 'Initially checked values (uncontrolled)'],
    onValueChange: ['(value: string[], details: { reason: string; event?: Event }) => void', null, 'Called with the new array of checked values'],
    onOptionChange: [
      '(option, checked: boolean, details: { reason: string; event?: Event }) => void',
      null,
      'Called for the changed option together with `onValueChange`, with its new state; not for a click on `parent`',
    ],
    parent: [
      'ReactNode',
      null,
      'Label of a parent “select all” checkbox. It toggles all options, shows the mixed state on a partial selection and indents the options. It is not part of the value',
    ],
    ...CONTROL_STATE_DOC,
    size: ["'sm' | 'md'", "'md'", SIZE_DOC],
    motion: ["'off' | 'basic' | 'enhanced'", 'theme', MOTION_DOC],
    disabled: ['boolean', 'false', 'Disables every checkbox of the group'],
    ...CONTROL_FORM_DOC,
    ...CONTROL_VALIDATE_DOC,
    className: ['string', null, 'Extra class on the wrapper (merged)'],
    id: ['string', null, 'id of the outer container, for example to scroll to the error of the whole group'],
    ref: ['Ref<HTMLDivElement>', null, 'Ref to the group (`<div role="group">`)'],
  },
);
