import { Slider as BaseSlider } from '@base-ui/react/slider';
import { cx, useControllable, useId } from '../react.js';
import { useControlValidation } from '../use-field-validation.js';
import { pickCaption, CONTROL_FORM_DOC, CONTROL_VALIDATE_DOC } from './FieldShell.jsx';
import { describe } from '../doc.js';
import { formatNumber, FORMAT_DOC, LOCALE_DOC } from '../number-format.js';

function SingleSlider({
  value,
  defaultValue = 0,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = false,
  disabled = false,
  onValueCommitted,
  largeStep = 10,
  format,
  locale,
  className,
  ...rest
}) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const id = useId();
  const clamp = (n) => Math.min(max, Math.max(min, n));
  const pct = ((v - min) / (max - min)) * 100;
  return (
    <div data-slot="slider" className={cx('bui-slider', disabled && 'bui-slider--disabled', className)}>
      {(label || showValue) && (
        <div data-slot="slider-head" className="bui-slider__head">
          <label htmlFor={id}>{label}</label>
          {showValue && <output htmlFor={id}>{formatNumber(v, format, locale)}</output>}
        </div>
      )}
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={v}
        disabled={disabled}
        style={{ '--bui-slider-pct': `${pct}%` }}
        aria-valuetext={format || locale ? formatNumber(v, format, locale) : undefined}
        onChange={(e) => setV(Number(e.target.value))}
        // a large step: Shift with an arrow, Page Up and Page Down
        onKeyDown={(e) => {
          const d = e.key === 'PageUp' || (e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowRight')) ? 1 : e.key === 'PageDown' || (e.shiftKey && (e.key === 'ArrowDown' || e.key === 'ArrowLeft')) ? -1 : 0;
          if (!d) return;
          e.preventDefault();
          setV(clamp(v + d * largeStep));
        }}
        // the value is committed when the pointer or the key is let go
        onPointerUp={(e) => onValueCommitted?.(Number(e.currentTarget.value))}
        onKeyUp={(e) => onValueCommitted?.(Number(e.currentTarget.value))}
        {...rest}
      />
    </div>
  );
}
/** Two thumbs: built on the Base UI Slider, which keeps them apart, moves them by keyboard and gives each its own input for a form. */
function RangeSlider({
  value,
  defaultValue = [25, 75],
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  minStepsBetweenValues = 0,
  label,
  showValue = false,
  disabled = false,
  thumbLabels = ['Minimum', 'Maximum'],
  onValueCommitted,
  largeStep = 10,
  format,
  locale,
  className,
  ...rest
}) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const id = useId();
  return (
    <BaseSlider.Root
      data-slot="range-slider"
      className={cx('bui-range', className)}
      value={v}
      onValueChange={(next) => setV(next)}
      onValueCommitted={onValueCommitted ? (next) => onValueCommitted(next) : undefined}
      min={min}
      max={max}
      step={step}
      minStepsBetweenValues={minStepsBetweenValues}
      largeStep={largeStep}
      format={format}
      locale={locale}
      disabled={disabled}
      aria-labelledby={label ? `${id}-label` : undefined}
      {...rest}
    >
      {(label || showValue) && (
        <div data-slot="slider-head" className="bui-slider__head">
          <span id={`${id}-label`}>{label}</span>
          {showValue && (
            <output>
              {formatNumber(v[0], format, locale)} – {formatNumber(v[1], format, locale)}
            </output>
          )}
        </div>
      )}
      <BaseSlider.Control data-slot="range-slider-control" className="bui-range__control">
        <BaseSlider.Track data-slot="range-slider-track" className="bui-range__track">
          <BaseSlider.Indicator data-slot="range-slider-indicator" className="bui-range__indicator" />
          {v.map((_, i) => (
            <BaseSlider.Thumb key={i} index={i} aria-label={thumbLabels[i]} data-slot="range-slider-thumb" className="bui-range__thumb" />
          ))}
        </BaseSlider.Track>
      </BaseSlider.Control>
    </BaseSlider.Root>
  );
}

export function Slider({ range = false, validate, validationMode, validationDebounceTime, error: errorProp, caption, className, ...props }) {
  // the value is kept here, so the slider can be checked: the one that draws it is always controlled
  const [v, setV] = useControllable(props.value, props.defaultValue ?? (range ? [25, 75] : 0), props.onValueChange);
  const check = useControlValidation({ validate, validationMode, validationDebounceTime, value: v, disabled: props.disabled, name: props.name });
  const error = errorProp ?? check.error;
  const note = error ? <span className="bui-slider__error" data-test="inputError">{error}</span> : pickCaption(caption) && <span className="bui-slider__caption">{pickCaption(caption)}</span>;
  const { defaultValue: _initial, ...others } = props;
  const shared = { ...others, value: v, onValueChange: setV, 'aria-invalid': error ? true : undefined };
  return (
    <div ref={check.ref} onBlur={check.onBlur} data-slot="slider-field" className={cx('bui-slider__field', className)}>
      {range ? <RangeSlider {...shared} /> : <SingleSlider {...shared} />}
      {note}
    </div>
  );
}
describe(Slider, 'Selects a number in a range, or with `range` two numbers: a lower and an upper bound', {
  range: ['boolean', 'false', 'Two thumbs: `value` and `defaultValue` are `[low, high]` and `onValueChange` gets the pair. Built on the Base UI Slider'],
  value: ['number | [number, number]', null, 'Value; a pair with `range`'],
  defaultValue: ['number | [number, number]', '0', 'Initial value; with `range` a pair, [25, 75] by default'],
  onValueChange: ['(value: number | [number, number]) => void', null, 'Called when the value changes'],
  min: ['number', '0', 'Minimum'],
  max: ['number', '100', 'Maximum'],
  step: ['number', '1', 'Step'],
  largeStep: ['number', '10', 'Step with Shift held, and of Page Up and Page Down'],
  format: FORMAT_DOC,
  locale: LOCALE_DOC,
  minStepsBetweenValues: ['number', '0', 'Range only: the least number of steps between the two thumbs'],
  label: ['ReactNode', null, 'Label above the track'],
  showValue: ['boolean', 'false', 'Show the current value; a range shows "lower – upper"'],
  thumbLabels: ['[string, string]', "['Minimum', 'Maximum']", 'Range only: accessible names of the two thumbs'],
  onValueCommitted: ['(value: number | [number, number]) => void', null, 'Called when the person lets go of the thumb or the key, with the final value (`onValueChange` is called all the way)'],
  caption: ["ReactNode | { normal?: ReactNode; error?: ReactNode }", null, 'The text under the slider: one text, or an object by status'],
  error: ['ReactNode', null, 'Error text under the slider; the message of `validate` shows in the same place'],
  disabled: ['boolean', 'false', 'Disabled state'],
  ...CONTROL_FORM_DOC,
  ...CONTROL_VALIDATE_DOC,
});
