import { cx, useId } from '../react.js';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { Token } from './Token.jsx';
import { controlNote, CONTROL_STATE_DOC } from './FieldShell.jsx';
import { describe } from '../doc.js';

/**
 * A group of chips: a title, a wrapping container and a caption or an error. With `options` it is a Base UI ToggleGroup
 * (the value is the array of the selected `value`s); with `children` a free layout of chips.
 * With `wrap={false}`, and in a `Bleed scroll` by itself, the tokens stand in one line and each one hugs its text: the line is what scrolls.
 */
export function TokenGroup({
  title,
  options,
  children,
  size = 'md',
  value,
  defaultValue,
  onValueChange,
  multiple = false,
  wrap = true,
  caption,
  status,
  className,
  ref,
  ...rest
}) {
  const titleId = useId();
  const note = controlNote({ status, caption });
  return (
    <div data-slot="token-group" data-wrap={wrap ? undefined : 'false'} className={cx('bui-token-group__field', size === 'sm' && 'bui-token-group__small', className)}>
      {title && (
        <div id={titleId} className="bui-token-group__title">
          {title}
        </div>
      )}
      {options ? (
        <ToggleGroup
          ref={ref}
          className="bui-token-group__list"
          multiple={multiple}
          value={value}
          defaultValue={defaultValue}
          onValueChange={(v, details) => onValueChange?.(v, details)}
          aria-labelledby={title ? titleId : undefined}
          {...rest}
        >
          {options.map((o) => (
            <Token key={o.value} value={o.value} size={size} disabled={o.disabled} icon={o.icon} avatar={o.avatar} counter={o.counter} endIcon={o.endIcon}>
              {o.label}
            </Token>
          ))}
        </ToggleGroup>
      ) : (
        <div ref={ref} className="bui-token-group__list">
          {children}
        </div>
      )}
      {note.text && (note.isError ? (
        <span className="bui-token-group__error" data-test="inputError">
          {note.text}
        </span>
      ) : (
        <span className="bui-token-group__caption">{note.text}</span>
      ))}
    </div>
  );
}
describe(
  TokenGroup,
  'A group of chips: a title, a wrapping container and a caption or an error. With `options` a managed set (the value is an array of the selected values), with `children` a free layout',
  {
    title: ['ReactNode', null, 'Group title'],
    options: ['Array<{ value: string; label: ReactNode; disabled?: boolean; icon?: ReactNode; avatar?: ReactNode; counter?: ReactNode }>', null, 'The chips of a managed group'],
    children: ['ReactNode', null, 'Chips of a free layout (without `options`)'],
    size: ["'sm' | 'md'", "'md'", 'Size of the chips and the title'],
    multiple: ['boolean', 'false', 'Several chips can be selected'],
    wrap: ['boolean', 'true', 'The tokens go to the next line when they do not fit. `false` keeps them in one line, each as wide as its text: put the group in a `Bleed scroll` and the line scrolls sideways as a whole (there the group does not wrap by itself)'],
    value: ['string[]', null, 'Selected values (controlled)'],
    defaultValue: ['string[]', null, 'Initially selected values (uncontrolled)'],
    onValueChange: ['(value: string[], details: { reason: string; event?: Event }) => void', null, 'Called with the new array of selected values'],
    ...CONTROL_STATE_DOC,
    className: ['string', null, 'Extra class on the wrapper (merged)'],
    ref: ['Ref<HTMLDivElement>', null, 'Ref to the group'],
  },
);
