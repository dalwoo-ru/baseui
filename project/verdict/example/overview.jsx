import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Card } from '../../../src/components/Card.jsx';
import { Table, proportional, pixel } from '../../../src/components/Table.jsx';
import { Popover } from '../../../src/components/Popover.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { Slider } from '../../../src/components/Slider.jsx';
import { NumberInput } from '../../../src/components/NumberInput.jsx';
import { Stack, Group } from '../../../src/components/Layout.jsx';
import { Dialog } from '../../../src/components/Dialog.jsx';
import { Form, FormRow } from '../../../src/components/Form.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { CapacityBar } from '../components/capacitybar.jsx';
import { BubbleChart } from '../components/bubblechart.jsx';
import { go, href, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { confidenceLevel, confidenceName, valueName, similarTo, isUnrated, NOT_RATED, days, num } from './core.js';
import { LevelChips } from './level-chips.jsx';

const VIEWS = [{ value: 'list', label: 'Список', icon: <Icon name="List" size={20} /> }, { value: 'map', label: 'Карта', icon: <Icon name="BarChart01" size={20} /> }];

/** The plan of the week above the table: how much of the capacity is taken, and the two things to do with it. */
function PlanBar() {
  const store = useStore();
  const items = store.plan.map((id) => store.byId(id)).filter(Boolean).map((h) => ({ id: h.id, name: h.name, days: h.days }));
  const same = store.best.ids.length === store.plan.length && store.best.ids.every((id) => store.plan.includes(id));
  return (
    <section className="vd-plan-bar" aria-label="План недели" data-test-id="plan-bar">
      <div><CapacityBar capacity={store.capacity} items={items} size="sm" /></div>
      <div className="vd-plan-bar__act">
        <Popover placement="bottom-end" label="Параметры расчёта" trigger={(props) => <Button variant="ghost" size="sm" label="Параметры" icon={<Icon name="Settings01" size={20} />} {...props} />}>
          <Method />
        </Popover>
        <Button variant="secondary" size="sm" label="Лучший набор" icon={<Icon name="Stars01" size={20} />} disabled={same || !store.best.ids.length} onClick={() => store.setPlan(store.best.ids)} data-test-id="take-best" />
        <Button variant="primary" size="sm" label="Зафиксировать решение" disabled={!store.plan.length} endContent={<Icon name="ArrowRight" size={20} />} onClick={() => go('/decide')} data-test-id="to-decide" />
      </div>
    </section>
  );
}

/** What the numbers rest on: the capacity and how much the demand counts against the value. */
function Method() {
  const store = useStore();
  return (
    <div className="vd-method">
      <Stack relation="group">
        <NumberInput label="Ресурс на неделю, дней" size="sm" min={0.5} max={30} step={0.5} value={store.capacity} onValueChange={(v) => v !== '' && v != null && store.setCapacity(v)} />
        <Stack relation="tight">
          <Slider label="Спрос или ценность" min={0} max={100} step={5} value={store.demandWeight} onValueChange={store.setDemandWeight} aria-label="Вес спроса" />
          <div className="vd-split"><span>Спрос {store.demandWeight}%</span><span>Ценность {100 - store.demandWeight}%</span></div>
        </Stack>
        <p className="vd-note">Польза = (спрос × вес + ценность × (1 − вес)) × уверенность</p>
      </Stack>
    </div>
  );
}

/** The hypotheses as a table: a row each, the facts and the score as columns, the checkbox puts a row in the plan. */
function HypothesisTable() {
  const store = useStore();
  const [sort, setSort] = useState({ key: 'perDay', direction: 'desc' });
  const data = store.hyps.map((h) => ({ ...h, perDay: store.scores[h.id].perDay }));
  const mobile = useMedia('(max-width: 767px)');
  const all = [
    { key: 'name', header: 'Гипотеза', sortable: true, width: proportional(3, { minWidth: 150 }), renderCell: (h) => <span className="vd-row__name">{h.name}{mobile && isUnrated(h) && <span className="vd-dim vd-row__sub">{NOT_RATED}</span>}</span> },
    { key: 'requests', header: 'Запросы', sortable: true, align: 'end', sortValue: (h) => h.requests ?? -1, renderCell: (h) => (h.requests == null ? <span className="vd-dim">Нет данных</span> : h.requests) },
    { key: 'days', header: 'Срок', sortable: true, align: 'end', width: pixel(mobile ? 76 : 110), renderCell: (h) => days(h.days) },
    { key: 'value', header: 'Ценность', sortable: true, align: 'end', sortValue: (h) => h.value ?? 0, renderCell: (h) => (h.value == null ? <span className="vd-dim">{valueName(null)}</span> : valueName(h.value)) },
    { key: 'confidence', header: 'Уверенность', sortable: true, align: 'end', sortValue: (h) => h.confidence ?? 0, renderCell: (h) => (h.confidence == null ? <span className="vd-dim">{confidenceName(null)}</span> : confidenceName(h.confidence)) },
    { key: 'perDay', header: mobile ? 'Польза' : 'Польза в день', sortable: true, align: 'end', width: pixel(mobile ? 80 : 140), renderCell: (h) => <span className="vd-num vd-num--cell">{num(h.perDay, 1)}</span> },
  ];
  const columns = mobile ? all.filter((c) => ['name', 'days', 'perDay'].includes(c.key)) : all;
  return (
    <Table
      caption="Гипотезы" data={data} columns={columns} density="balanced" hoverable
      sort={sort} onSortChange={(next) => setSort((prev) => next || { key: prev.key, direction: prev.direction === 'asc' ? 'desc' : 'asc' })}
      selectionMode="multiple" selectedKeys={store.plan} onSelectionChange={(keys) => store.setPlan([...keys])}
      onRowClick={(h) => go(`/h/${h.id}`)}
      emptyState="Гипотез нет" data-test-id="list"
    />
  );
}

/** A new hypothesis: the name and the cost are enough; the assumptions stay "not rated" until the team makes them. */
const EMPTY = { name: '', days: 2, requests: '', value: null, confidence: null };
function AddDialog({ open, onClose, onAdded }) {
  const store = useStore();
  const [v, setV] = useState(EMPTY);
  const set = (c) => setV((x) => ({ ...x, ...c }));
  const twin = similarTo(v.name, store.hyps);
  const close = () => { setV(EMPTY); onClose(); };
  const submit = () => {
    const id = store.addHypothesis({ name: v.name.trim(), days: Number(v.days), requests: v.requests == null || v.requests === '' ? null : Number(v.requests), value: v.value, confidence: v.confidence });
    setV(EMPTY);
    onAdded(id, v.name.trim(), v.value == null || v.confidence == null);
  };
  return (
    <Dialog open={open} onOpenChange={(o) => !o && close()} title="Новая гипотеза" primaryAction={<Button variant="primary" type="submit" form="vd-add" label="Добавить" />}>
      <Form id="vd-add" onSubmit={submit}>
        <TextInput label="Название" value={v.name} onChange={(e) => set({ name: e.target.value })} validate={(t) => (t.trim() ? null : 'Назовите гипотезу')} status={twin ? 'warning' : undefined} caption={twin ? `Похоже на «${twin.name}», она уже в списке` : undefined} data-test-id="add-name" />
        <FormRow>
          <NumberInput label="Срок, дней" min={0.5} step={0.5} value={v.days} onValueChange={(n) => set({ days: n === '' ? '' : n })} validate={(n) => (Number(n) > 0 ? null : 'Нужен срок больше нуля')} data-test-id="add-days" />
          <NumberInput label="Запросов за месяц" min={0} step={1} value={v.requests} onValueChange={(n) => set({ requests: n })} data-test-id="add-requests" />
        </FormRow>
        <LevelChips title="Ценность для пользователя" level={v.value} onLevel={(n) => set({ value: n })} data-test-id="add-value" />
        <LevelChips title="Уверенность" level={v.confidence == null ? null : confidenceLevel(v.confidence)} onLevel={(n) => set({ confidence: n == null ? null : n * 20 })} data-test-id="add-confidence" />
      </Form>
    </Dialog>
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
      <header className="vd-head">
        <h1 className="vd-h2">Гипотезы</h1>
        <div className="vd-tools">
          <SegmentedControl label="Вид" options={VIEWS} value={view} onValueChange={setView} size="sm" showLabel={false} />
          {store.removed.length > 0 && <Button variant="ghost" size="sm" label={`Вернуть убранные (${store.removed.length})`} onClick={() => store.restoreHypotheses()} data-test-id="restore" />}
          <Button variant="secondary" size="sm" label="Добавить" icon={<Icon name="Plus" size={20} />} onClick={() => setAdding(true)} data-test-id="add-hypothesis" />
        </div>
      </header>
      <PlanBar />
      {view === 'list' ? <HypothesisTable /> : <Card variant="surface" padding={4}><BubbleChart points={points} capacity={store.capacity} onPick={(id) => go(`/h/${id}`)} /></Card>}
      <AddDialog open={adding} onClose={() => setAdding(false)} onAdded={added} />
    </div>
  );
}
