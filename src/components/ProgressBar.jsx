import { cx } from '../react.js';
import { describe } from '../doc.js';
import { formatNumber, FORMAT_DOC, LOCALE_DOC } from '../number-format.js';

// The state of the progress, the same values as the `status` of a Status: `neutral` is plain progress in the brand color, a status color is for progress that has that status (rule D7)
export const PROGRESS_STATUSES = ['neutral', 'accent', 'success', 'warning', 'error'];
export const MAX_SECTIONS = 8;

export function ProgressBar({ value, min = 0, max = 100, format, locale, getAriaValueText, size = 'md', status = 'neutral', sections = 1, label, showValue = false, className, ...rest }) {
  // no value (or null) is an indeterminate bar: something is going on, and how much is not known
  const determinate = typeof value === 'number';
  const pct = determinate ? Math.min(100, Math.max(0, ((value - min) / (max - min || 1)) * 100)) : undefined;
  // what the bar says: the percent of the way by default, the number itself with `format` ("3 of 12 GB" is the page's to write in `getAriaValueText`)
  const text = !determinate ? undefined : format ? formatNumber(value, format, locale) : `${Math.round(pct)}%`;
  const count = Math.min(MAX_SECTIONS, Math.max(1, Math.round(Number(sections)) || 1));
  const split = determinate && count > 1;
  // section i covers [i, i + 1) of count: its fill is the part of the value inside that slice
  const fillOf = (i) => Math.min(100, Math.max(0, (pct * count) - i * 100));
  return (
    <div data-slot="progress" data-size={size} data-status={status} className={cx('bui-progress', `bui-progress--${size}`, className)} {...rest}>
      {(label || (showValue && determinate)) && (
        <div data-slot="progress-head" className="bui-progress__head">
          <span>{label}</span>
          {showValue && determinate && <span data-slot="progress-value" className="bui-progress__value">{text}</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={typeof label === 'string' ? label : undefined}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={determinate ? value : undefined}
        aria-valuetext={determinate ? (getAriaValueText ? getAriaValueText(text, value) : format ? text : undefined) : undefined}
        data-indeterminate={determinate ? undefined : ''}
        data-complete={determinate && value >= max ? '' : undefined}
        data-slot="progress-track"
        className={cx('bui-progress__track', !determinate && 'bui-progress__track--indeterminate', split && 'bui-progress__track--sections')}
      >
        {split ? (
          Array.from({ length: count }, (_, i) => (
            <span key={i} data-slot="progress-section" className="bui-progress__section">
              <span data-slot="progress-fill" className="bui-progress__fill" style={{ width: `${fillOf(i)}%` }} />
            </span>
          ))
        ) : (
          <div data-slot="progress-fill" className="bui-progress__fill" style={determinate ? { width: `${pct}%` } : undefined} />
        )}
      </div>
    </div>
  );
}

describe(ProgressBar, 'A linear progress indicator', {
  value: ['number | null', null, 'Progress from `min` to `max` (0 to 100 by default); without it, or with null, the bar is indeterminate: something is going on, and how much is not known'],
  min: ['number', '0', 'The value of an empty bar'],
  max: ['number', '100', 'The value of a full bar'],
  format: FORMAT_DOC,
  locale: LOCALE_DOC,
  getAriaValueText: ['(formatted: string, value: number) => string', null, 'What a screen reader says for the value ("3 of 12 files"); by default the percent, or the formatted number with `format`'],
  size: ["'sm' | 'md'", "'md'", 'Bar thickness'],
  status: [
    "'neutral' | 'accent' | 'success' | 'warning' | 'error'",
    "'neutral'",
    'The state of the progress; it sets the color of the fill: `neutral` (the brand color) or `accent` for plain progress; `success`, `warning` or `error` only when the progress has that status (a quota that is nearly full, an upload that failed)',
  ],
  sections: ['1 | 2 | 3 | 4 | 5 | 6 | 7 | 8', '1', 'Splits the bar into equal sections (1 to 8) with a gap; the value fills them one after another. Indeterminate bars are not split'],
  label: ['ReactNode', null, 'Label above the bar'],
  showValue: ['boolean', 'false', 'Show the value: the percent of the way, or the number as `format` writes it'],
});
