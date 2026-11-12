import { Button } from '../../../src/components/Button.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { Popover } from '../../../src/components/Popover.jsx';
import { TokenGroup } from '../../../src/components/TokenGroup.jsx';
import { NumberInput } from '../../../src/components/NumberInput.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { CapacityBar } from '../components/capacitybar.jsx';
import { go } from './util.js';
import { useStore } from './store.jsx';

/** The plan of the week above the table: how much of the capacity is taken, and the two things to do with it. */
export function PlanBar() {
  const store = useStore();
  const items = store.plan.map((id) => store.byId(id)).filter(Boolean).map((h) => ({ id: h.id, name: h.name, days: h.days }));
  const same = store.best.ids.length === store.plan.length && store.best.ids.every((id) => store.plan.includes(id));
  return (
    <section className="vd-island vd-plan-bar" aria-label="План недели" data-test-id="plan-bar">
      <div><CapacityBar capacity={store.capacity} items={items} size="sm" renderUsed={(text) => <Period text={text} />} /></div>
      <div className="vd-plan-bar__act">
        <Button variant="secondary" size="sm" label="Лучший набор" icon={<Icon name="Stars01" size={20} />} disabled={same || !store.best.ids.length} onClick={() => store.setPlan(store.best.ids)} data-test-id="take-best" />
        <Button variant="primary" size="sm" label="Зафиксировать решение" disabled={!store.plan.length} endContent={<Icon name="ArrowRight" size={20} />} onClick={() => go('/decide')} data-test-id="to-decide" />
      </div>
    </section>
  );
}

const PERIODS = [{ value: '5', label: 'Неделя' }, { value: '10', label: 'Спринт' }, { value: '20', label: 'Месяц' }, { value: '60', label: 'Квартал' }];

/** The period and the free days in it: the label "used of free" of the plan is the way in. The period has quick choices. */
function Period({ text }) {
  const store = useStore();
  return (
    <Popover placement="bottom-start" label="Дни" trigger={(props) => <Button variant="ghost" size="xsm" label={text} {...props} data-test-id="period" />}>
      <div className="vd-method">
        <Stack relation="group">
          <Stack relation="related">
            <NumberInput label="Всего дней" size="sm" min={1} max={365} step={1} value={store.total} onValueChange={(v) => v !== '' && v != null && store.setTotal(v)} data-test-id="period-total" />
            <TokenGroup size="sm" aria-label="Период" options={PERIODS} value={PERIODS.some((p) => Number(p.value) === store.total) ? [String(store.total)] : []} onValueChange={(v) => v.length && store.setTotal(Number(v[v.length - 1]))} />
          </Stack>
          <NumberInput label="Свободно дней" size="sm" min={0.5} max={store.total} step={0.5} value={store.capacity} onValueChange={(v) => v !== '' && v != null && store.setCapacity(v)} data-test-id="period-free" />
        </Stack>
      </div>
    </Popover>
  );
}


