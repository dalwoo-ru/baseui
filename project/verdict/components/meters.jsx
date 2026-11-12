// Small marks for a number: the dots of a 1 to 5 value, and a thin bar for a share. Depends on baseui only.
import { cx } from '../../../src/react.js';

/** Five dots, `value` of them filled: the value of an idea. */
export function Dots({ value, max = 5, label, className }) {
  return (
    <span className={cx('vd-dots', className)} role="img" aria-label={label ?? `${value} из ${max}`}>
      {Array.from({ length: max }, (_, i) => <i key={i} data-on={i < value || undefined} />)}
    </span>
  );
}

/** A thin bar, `share` from 0 to 100. */
export function ShareBar({ share, tone, label, className }) {
  return (
    <span className={cx('vd-share', className)} data-tone={tone} role="img" aria-label={label ?? `${Math.round(share)}%`}>
      <i style={{ width: `${Math.max(0, Math.min(100, share))}%` }} />
    </span>
  );
}
