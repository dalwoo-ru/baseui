// The capacity of the week as a bar: every idea of the plan is a part of it as wide as its days, the free days are left empty, and what does not fit is shown as an overflow.
// Depends on baseui only.
import { cx } from '../../../src/react.js';

const dayText = (n) => `${Math.round(n * 10) / 10}`.replace('.', ',');
/** "1 день", "3 дня", "5 дней", "1,5 дня" */
const unit = (n) => {
  const r = Math.round(n * 10) / 10;
  const word = !Number.isInteger(r) ? 'дня' : r % 10 === 1 && r % 100 !== 11 ? 'день' : r % 10 >= 2 && r % 10 <= 4 && (r % 100 < 10 || r % 100 >= 20) ? 'дня' : 'дней';
  return `${dayText(r)} ${word}`;
};

/** `items`: the ideas of the plan, { id, name, days }. `capacity`: days. `renderUsed(text)` draws the text "used of capacity" (a page can make it a control). */
export function CapacityBar({ capacity, items, size = 'md', renderUsed, className, ...rest }) {
  const used = items.reduce((n, i) => n + i.days, 0);
  const over = used > capacity + 1e-9;
  const total = Math.max(capacity, used);
  return (
    <div data-slot="capacity-bar" data-over={over || undefined} data-size={size} className={cx('vd-cap', className)} {...rest}>
      <div className="vd-cap__track" role="img" aria-label={`Занято ${dayText(used)} из ${dayText(capacity)} дней${over ? ', ресурс превышен' : ''}`}>
        {items.map((i, n) => (
          <span key={i.id} className="vd-cap__part" data-n={n % 4} style={{ flexGrow: i.days / total }} title={`${i.name}: ${unit(i.days)}`}>
            <span className="vd-cap__name">{i.name}</span>
          </span>
        ))}
        {!over && capacity - used > 1e-9 && <span className="vd-cap__free" style={{ flexGrow: (capacity - used) / total }} />}
      </div>
      <div className="vd-cap__scale">
        {renderUsed ? renderUsed(`${dayText(used)} из ${unit(capacity)}`) : <span>{dayText(used)} из {unit(capacity)}</span>}
        <span className="vd-cap__left">{over ? `Не хватает ${unit(used - capacity)}` : capacity - used > 1e-9 ? `Свободно ${unit(capacity - used)}` : 'Ресурс занят полностью'}</span>
      </div>
    </div>
  );
}
