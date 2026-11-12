import { TokenGroup } from '../../../src/components/TokenGroup.jsx';
import { LEVEL_OPTIONS } from './core.js';

/** A rating in five named steps as chips. Nothing pressed is "not rated": pressing the chosen chip again takes the rating back. `level` is 1..5 or null. */
export function LevelChips({ title, level, onLevel, ...rest }) {
  return (
    <TokenGroup
      title={title} size="sm" options={LEVEL_OPTIONS}
      value={level == null ? [] : [String(level)]}
      onValueChange={(v) => onLevel(v.length ? Number(v[v.length - 1]) : null)}
      {...rest}
    />
  );
}
