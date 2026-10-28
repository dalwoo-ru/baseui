import { Slider as BaseSlider } from '@base-ui/react/slider';
import { cx, useControllable, useId } from '../react.js';
import { describe } from '../doc.js';

export function Slider({
  value,
  defaultValue = 0,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  showValue = false,
  disabled = false,
  className,
  ...rest
}) {
  const [v, setV] = useControllable(value, defaultValue, onValueChange);
  const id = useId();
  const pct = ((v - min) / (max - min)) * 100;
  return (
    <div data-slot="slider" className={cx('bui-slider', disabled && 'bui-slider--disabled', className)}>
      {(label || showValue) && (
        <div data-slot="slider-head" className="bui-slider__head">
          <label htmlFor={id}>{label}</label>
          {showValue && <output htmlFor={id}>{v}</output>}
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
        onChange={(e) => setV(Number(e.target.value))}
        {...rest}
      />
    </div>
  );
}
describe(Slider, 'Selects a number in a range.', {
  value: ['number', null, 'Value'],
  defaultValue: ['number', '0', 'Initial value'],
  onValueChange: ['(value: number) => void', null, 'Called when the value changes'],
  min: ['number', '0', 'Minimum'],
  max: ['number', '100', 'Maximum.'],
  step: ['number', '1', 'Step.'],
  label: ['ReactNode', null, 'Label above the track'],
  showValue: ['boolean', 'false', 'Show the current value'],
  disabled: ['boolean', 'false', 'Disabled state'],
});

/**
 * A slider with two thumbs: it selects a range. Built on the Base UI Slider, which keeps the thumbs apart,
 * moves them by keyboard and gives each one its own input for a form.
 */
export function RangeSlider({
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
      min={min}
      max={max}
      step={step}
      minStepsBetweenValues={minStepsBetweenValues}
      disabled={disabled}
      aria-labelledby={label ? `${id}-label` : undefined}
      {...rest}
    >
      {(label || showValue) && (
        <div data-slot="slider-head" className="bui-slider__head">
          <span id={`${id}-label`}>{label}</span>
          {showValue && (
            <output>
              {v[0]} – {v[1]}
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
describe(RangeSlider, 'Selects a range of numbers with two thumbs: a lower and an upper bound.', {
  value: ['[number, number]', null, 'The bounds (controlled)'],
  defaultValue: ['[number, number]', '[25, 75]', 'Initial bounds'],
  onValueChange: ['(value: [number, number]) => void', null, 'Called when a bound changes'],
  min: ['number', '0', 'Minimum'],
  max: ['number', '100', 'Maximum'],
  step: ['number', '1', 'Step'],
  minStepsBetweenValues: ['number', '0', 'The least number of steps between the two thumbs'],
  label: ['ReactNode', null, 'Label above the track; also the accessible name'],
  showValue: ['boolean', 'false', 'Show the bounds as "lower – upper"'],
  thumbLabels: ['[string, string]', "['Minimum', 'Maximum']", 'Accessible names of the two thumbs'],
  disabled: ['boolean', 'false', 'Disabled state'],
  name: ['string', null, 'Name in a native form'],
  className: ['string', null, 'Extra class on the root'],
});
