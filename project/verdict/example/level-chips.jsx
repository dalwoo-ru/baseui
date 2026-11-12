import { useState, useEffect, useRef } from '../../../src/react.js';
import { TokenGroup } from '../../../src/components/TokenGroup.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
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

/** Something that appears under the field the person is on: it scrolls into view, so the person sees that something came. */
export function Reveal({ children }) {
  const ref = useRef(null);
  useEffect(() => { ref.current?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }); }, []);
  return <div ref={ref}>{children}</div>;
}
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
        <Reveal>
          <TextInput
            label="Сколько дней" labelPlacement="none" placeholder="Сколько дней" inputMode="numeric"
            value={value > 0 ? String(value) : ''}
            onChange={(e) => { const n = Number(e.target.value.replace(',', '.')); onValue(Number.isFinite(n) && n > 0 ? n : null); }}
            data-test-id="add-days-exact"
          />
        </Reveal>
      )}
    </Stack>
  );
}
