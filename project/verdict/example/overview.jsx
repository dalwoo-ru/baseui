import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Card } from '../../../src/components/Card.jsx';
import { Checkbox } from '../../../src/components/Checkbox.jsx';
import { Table, proportional, pixel } from '../../../src/components/Table.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { Popover } from '../../../src/components/Popover.jsx';
import { TokenGroup } from '../../../src/components/TokenGroup.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { NumberInput } from '../../../src/components/NumberInput.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { CapacityBar } from '../components/capacitybar.jsx';
import { BubbleChart } from '../components/bubblechart.jsx';
import { go, href, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { confidenceName, valueName, isUnrated, NOT_RATED, days, num } from './core.js';
import { AddDialog } from './add-dialog.jsx';
import { Panel } from './panel.jsx';

const VIEWS = [{ value: 'list', label: 'Список', icon: <Icon name="List" size={20} /> }, { value: 'map', label: 'Карта', icon: <Icon name="BarChart01" size={20} /> }];

/** The plan of the week above the table: how much of the capacity is taken, and the two things to do with it. */
function PlanBar() {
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

/** The hypotheses as a table: a row each, the facts and the score as columns, the checkbox puts a row in the plan. */
function HypothesisTable() {
  const store = useStore();
  const [sort, setSort] = useState({ key: 'perDay', direction: 'desc' });
  const data = store.hyps.map((h) => ({ ...h, perDay: store.scores[h.id].perDay }));
  const mobile = useMedia('(max-width: 767px)');
  const all = [
    { key: 'plan', header: '', width: pixel(40), renderCell: (h) => <span onClick={(e) => e.stopPropagation()} role="presentation"><Checkbox aria-label={`В план: ${h.name}`} checked={store.plan.includes(h.id)} onCheckedChange={() => store.togglePlan(h.id)} data-test-id={`plan-${h.id}`} /></span> },
    { key: 'name', header: 'Гипотеза', sortable: true, width: proportional(3, { minWidth: 150 }), renderCell: (h) => <span className="vd-row__name">{h.name}{mobile && isUnrated(h) && <span className="vd-dim vd-row__sub">{NOT_RATED}</span>}</span> },
    { key: 'requests', header: 'Запросы', sortable: true, align: 'end', sortValue: (h) => h.requests ?? -1, renderCell: (h) => (h.requests == null ? <span className="vd-dim">Нет данных</span> : h.requests) },
    { key: 'days', header: 'Сложность', sortable: true, align: 'end', width: pixel(mobile ? 76 : 110), renderCell: (h) => days(h.days) },
    { key: 'value', header: 'Ценность', sortable: true, align: 'end', sortValue: (h) => h.value ?? 0, renderCell: (h) => (h.value == null ? <span className="vd-dim">{valueName(null)}</span> : valueName(h.value)) },
    { key: 'confidence', header: 'Уверенность', sortable: true, align: 'end', sortValue: (h) => h.confidence ?? 0, renderCell: (h) => (h.confidence == null ? <span className="vd-dim">{confidenceName(null)}</span> : confidenceName(h.confidence)) },
    { key: 'by', header: 'Добавил', sortable: true, sortValue: (h) => store.authorOf(h.by)?.name || '', renderCell: (h) => (store.authorOf(h.by) ? store.authorOf(h.by).name.split(' ')[0] : <span className="vd-dim">—</span>) },
    { key: 'perDay', header: mobile ? 'Польза' : 'Польза в день', sortable: true, align: 'end', width: pixel(mobile ? 80 : 140), renderCell: (h) => <span className="vd-num vd-num--cell">{num(h.perDay, 1)}</span> },
  ];
  const columns = mobile ? all.filter((c) => ['plan', 'name', 'days', 'perDay'].includes(c.key)) : all;
  return (
    <Table
      caption="Гипотезы" data={data} columns={columns} density="balanced" hoverable
      sort={sort} onSortChange={(next) => setSort((prev) => next || { key: prev.key, direction: prev.direction === 'asc' ? 'desc' : 'asc' })}
      onRowClick={(h) => go(`/h/${h.id}`)}
      framed={false} emptyState="Гипотез нет" data-test-id="list"
    />
  );
}

export function Overview() {
  const store = useStore();
  const [view, setView] = useState('list');
  const [adding, setAdding] = useState(false);
  const { toast } = useToast();
  const added = (id, name, unrated) => {
    setAdding(false);
    toast({ message: `Добавлено: ${name}`, status: 'success', ...(unrated ? { action: { label: 'Оценить', onClick: () => go(`/h/${id}`) } } : {}) });
  };
  const maxBenefit = Math.max(...store.hyps.map((h) => store.scores[h.id].benefit), 1);
  const maxReq = Math.max(...store.hyps.map((h) => h.requests));
  const points = store.hyps.map((h) => ({ id: h.id, name: h.name, x: h.days, y: (store.scores[h.id].benefit / maxBenefit) * 100, r: h.requests / maxReq, state: store.plan.includes(h.id) ? 'plan' : undefined }));
  return (
    <div className="vd-wrap vd-page">
      <header className="vd-head"><h1 className="vd-h2">Гипотезы</h1></header>
      <PlanBar />
      <Panel
        start={<SegmentedControl label="Вид" options={VIEWS} value={view} onValueChange={setView} size="sm" showLabel={false} />}
        end={<>
          {store.removed.length > 0 && <Button variant="ghost" size="sm" label={`Вернуть убранные (${store.removed.length})`} onClick={() => store.restoreHypotheses()} data-test-id="restore" />}
          <Button variant="secondary" size="sm" label="Добавить" icon={<Icon name="Plus" size={20} />} onClick={() => setAdding(true)} data-test-id="add-hypothesis" />
        </>}
      >
        {view === 'list' ? <HypothesisTable /> : <div><BubbleChart points={points} capacity={store.capacity} onPick={(id) => go(`/h/${id}`)} /></div>}
      </Panel>
      {adding && <AddDialog onClose={() => setAdding(false)} onAdded={added} />}
    </div>
  );
}
