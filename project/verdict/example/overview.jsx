import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Card } from '../../../src/components/Card.jsx';
import { Link } from '../../../src/components/Link.jsx';
import { Table, proportional, pixel } from '../../../src/components/Table.jsx';
import { Popover } from '../../../src/components/Popover.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { Slider } from '../../../src/components/Slider.jsx';
import { SelectInput } from '../../../src/components/SelectInput.jsx';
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
import { LEVEL_OPTIONS, confidenceLevel, confidenceName, valueName, days, num } from './core.js';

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
    { key: 'name', header: 'Гипотеза', sortable: true, width: proportional(3, { minWidth: 150 }), renderCell: (h) => <Link className="vd-row__name" href={href(`/h/${h.id}`)} onClick={(e) => e.stopPropagation()}>{h.name}</Link> },
    { key: 'requests', header: 'Запросы', sortable: true, align: 'end', renderCell: (h) => h.requests },
    { key: 'days', header: 'Срок', sortable: true, align: 'end', width: pixel(mobile ? 76 : 110), renderCell: (h) => days(h.days) },
    { key: 'value', header: 'Ценность', sortable: true, align: 'end', renderCell: (h) => valueName(h.value) },
    { key: 'confidence', header: 'Уверенность', sortable: true, align: 'end', renderCell: (h) => confidenceName(h.confidence) },
    { key: 'perDay', header: mobile ? 'Польза' : 'Польза в день', sortable: true, align: 'end', width: pixel(mobile ? 80 : 140), renderCell: (h) => <span className="vd-num vd-num--cell">{num(h.perDay, 1)}</span> },
  ];
  const columns = mobile ? all.filter((c) => ['name', 'days', 'perDay'].includes(c.key)) : all;
  return (
    <Table
      caption="Гипотезы" data={data} columns={columns} density="balanced" hoverable
      sort={sort} onSortChange={(next) => setSort(next || { key: 'perDay', direction: 'desc' })}
      selectionMode="multiple" selectedKeys={store.plan} onSelectionChange={(keys) => store.setPlan([...keys])}
      onRowClick={(h) => go(`/h/${h.id}`)}
      emptyState="Гипотез нет" data-test-id="list"
    />
  );
}

/** A new hypothesis: the facts, then the two assumptions. */
function AddDialog({ open, onClose }) {
  const store = useStore();
  const { toast } = useToast();
  const [v, setV] = useState({ name: '', requests: 10, days: 2, value: 3, confidence: 60 });
  const set = (c) => setV((x) => ({ ...x, ...c }));
  const submit = () => {
    store.addHypothesis({ name: v.name.trim(), requests: Number(v.requests), days: Number(v.days), value: v.value, confidence: v.confidence });
    toast({ message: `Добавлено: ${v.name.trim()}`, status: 'success' });
    setV({ name: '', requests: 10, days: 2, value: 3, confidence: 60 });
    onClose();
  };
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()} title="Новая гипотеза" subtitle="Факты и допущения можно изменить потом" primaryAction={<Button variant="primary" type="submit" form="vd-add" label="Добавить" />}>
      <Form id="vd-add" onSubmit={submit}>
        <TextInput label="Название" value={v.name} onChange={(e) => set({ name: e.target.value })} validate={(t) => (t.trim() ? null : 'Назовите гипотезу')} />
        <FormRow>
          <NumberInput label="Запросов за месяц" min={0} step={1} value={v.requests} onValueChange={(n) => set({ requests: n === '' ? 0 : n })} />
          <NumberInput label="Оценка, дней" min={0.5} step={0.5} value={v.days} onValueChange={(n) => set({ days: n === '' ? 1 : n })} />
        </FormRow>
        <SelectInput label="Ценность для пользователя" options={LEVEL_OPTIONS} value={String(v.value)} onValueChange={(n) => set({ value: Number(n) })} />
        <SelectInput label="Уверенность" options={LEVEL_OPTIONS} value={String(confidenceLevel(v.confidence))} onValueChange={(n) => set({ confidence: Number(n) * 20 })} />
      </Form>
    </Dialog>
  );
}

export function Overview() {
  const store = useStore();
  const [view, setView] = useState('list');
  const [adding, setAdding] = useState(false);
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
      <AddDialog open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
