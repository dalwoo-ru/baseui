import { useState } from '../../../src/react.js';
import { TokenGroup } from '../../../src/components/TokenGroup.jsx';
import { NumberInput } from '../../../src/components/NumberInput.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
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

const MORE = 'more';
/**
 * The complexity in days as chips: not rated, 1 to 5, and "More" that opens a field for the exact number. `value` is a number of days or null.
 * A number above five is "More" with the number in the field.
 */
export function DaysChips({ title, value, onValue, ...rest }) {
  const [more, setMore] = useState(value > DAY_STEPS.at(-1));
  const chosen = more ? MORE : String(value > 0 ? value : 0);
  const options = [{ value: '0', label: NOT_RATED }, ...DAY_STEPS.map((d) => ({ value: String(d), label: days(d) })), { value: MORE, label: 'Больше' }];
  return (
    <Stack relation="related">
      <TokenGroup
        title={title} size="sm" options={options}
        value={[chosen]}
        onValueChange={(v) => {
          const pick = v.length ? v[v.length - 1] : '0';
          if (pick === MORE) { setMore(true); if (!(value > DAY_STEPS.at(-1))) onValue(null); return; }
          setMore(false);
          onValue(Number(pick) || null);
        }}
        {...rest}
      />
      {more && (
        <NumberInput
          label="Сколько дней точно" min={DAY_STEPS.at(-1) + 1} step={1} value={value > 0 ? value : ''}
          onValueChange={(n) => onValue(n === '' || n == null ? null : n)}
          validate={(n) => (n == null || n > DAY_STEPS.at(-1) ? null : `Больше ${DAY_STEPS.at(-1)} дней`)}
          data-test-id="add-days-exact"
        />
      )}
    </Stack>
  );
}
