import { TokenGroup } from '../../../src/components/TokenGroup.jsx';
import { LEVEL_OPTIONS, DAY_STEPS, NOT_RATED, days } from './core.js';

/** A rating in five named steps as chips. Nothing pressed is "not rated": pressing the chosen chip again takes the rating back. `level` is 1..5 or null. */
export function LevelChips({ title, level, onLevel, ...rest }) {
  return (
    <TokenGroup
      title={title} size="sm" options={LEVEL_OPTIONS}
      value={[String(level ?? 0)]}
      onValueChange={(v) => { const n = v.length ? Number(v[v.length - 1]) : 0; onLevel(n === 0 ? null : n); }}
      {...rest}
    />
  );
}

/** The complexity in steps of days as chips, the same way: nothing chosen is "not rated". `value` is a number of days or null; a number outside the steps is added to them. */
export function DaysChips({ title, value, onValue, ...rest }) {
  const steps = [...new Set([...DAY_STEPS, ...(value > 0 ? [value] : [])])].sort((a, b) => a - b);
  const options = [{ value: '0', label: NOT_RATED }, ...steps.map((d) => ({ value: String(d), label: days(d) }))];
  return (
    <TokenGroup
      title={title} size="sm" options={options}
      value={[String(value > 0 ? value : 0)]}
      onValueChange={(v) => { const n = v.length ? Number(v[v.length - 1]) : 0; onValue(n === 0 ? null : n); }}
      {...rest}
    />
  );
}
