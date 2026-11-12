import { TokenGroup } from '../../../src/components/TokenGroup.jsx';
import { LEVEL_OPTIONS } from './core.js';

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
