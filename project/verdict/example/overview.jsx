import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Card } from '../../../src/components/Card.jsx';
import { Accordion } from '../../../src/components/Accordion.jsx';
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
import { go, href } from './util.js';
import { useStore } from './store.jsx';
import { days, num, plural, stabilityWord } from './core.js';

const VIEWS = [{ value: 'list', label: 'Список', icon: <Icon name="List" size={20} /> }, { value: 'map', label: 'Карта', icon: <Icon name="BarChart01" size={20} /> }];

/** One hypothesis: its name and the one line about it, the facts that matter, the score, and the way into the plan. */
function HypothesisRow({ h, rank, recommended }) {
  const store = useStore();
  const s = store.scores[h.id];
  const inPlan = store.plan.includes(h.id);
  return (
    <li className="vd-row" data-plan={inPlan || undefined} data-test-id={`row-${h.id}`}>
      <span className="vd-row__rank" aria-hidden="true">{rank}</span>
      <div className="vd-row__body">
        <div className="vd-row__head">
          <a className="vd-row__name" href={href(`/h/${h.id}`)}>{h.name}</a>
          {recommended && <Badge size="sm" variant="accent-light" icon={<Icon name="Stars01" size={14} />} label="В рекомендации" />}
        </div>
        <p className="vd-row__what">{h.what}</p>
        <p className="vd-row__meta">{plural(h.requests, 'запрос', 'запроса', 'запросов')} · {days(h.days)} · ценность {h.value} из 5 · уверенность {Math.round(h.confidence)}%</p>
      </div>
      <div className="vd-row__score" title={`Польза ${num(s.benefit)} при ${days(h.days)}`}>
        <span className="vd-num">{num(s.perDay, 1)}</span>
        <span className="vd-row__unit">польза в день</span>
      </div>
      <div className="vd-row__act">
        <Button variant="secondary" size="sm" label={inPlan ? 'Убрать' : 'В план'} icon={<Icon name={inPlan ? 'Minus' : 'Plus'} size={20} />} onClick={() => store.togglePlan(h.id)} data-test-id={`plan-${h.id}`} />
      </div>
    </li>
  );
}

/** The advice: the set that gives the most within the week, in one card. */
function Recommendation() {
  const store = useStore();
  const { best, capacity } = store;
  const same = best.ids.length === store.plan.length && best.ids.every((id) => store.plan.includes(id));
  if (!best.ids.length) {
    return <Card variant="surface" padding={5}><Stack relation="related"><h2 className="vd-h3">Рекомендация</h2><p className="vd-text">Ни одна гипотеза не укладывается в ресурс {days(capacity)}. Увеличьте ресурс или разбейте самую короткую на части</p></Stack></Card>;
  }
  return (
    <Card variant="surface" padding={5} data-test-id="recommendation">
      <Stack relation="group">
        <Group titleGap="tight" title={<span className="vd-eyebrow">Лучший набор на {days(capacity)}</span>} titleAs="div">
          <ul className="vd-chips">{best.ids.map((id) => <li key={id}>{store.byId(id).name}</li>)}</ul>
        </Group>
        <CapacityBar capacity={capacity} items={best.ids.map((id) => ({ id, name: store.byId(id).name, days: store.byId(id).days }))} />
        <p className="vd-note">Польза {num(best.benefit)}. Устойчивость {stabilityWord(store.stability.share)}: набор остаётся лучшим в {Math.round(store.stability.share * 100)}% проверок</p>
        <Button variant={same ? 'secondary' : 'primary'} size="lg" label={same ? 'Уже в плане' : 'Взять в план'} icon={<Icon name={same ? 'Check' : 'Stars01'} size={20} />} onClick={() => store.setPlan(best.ids)} data-test-id="take-best" />
      </Stack>
    </Card>
  );
}

/** What the numbers rest on, closed until someone asks: the capacity and how much the demand counts. */
function Method() {
  const store = useStore();
  return (
    <Accordion title="Как считаем" headingLevel={2}>
      <Stack relation="group">
        <NumberInput label="Ресурс на неделю, дней" size="sm" min={0.5} max={30} step={0.5} value={store.capacity} onValueChange={(v) => v !== '' && v != null && store.setCapacity(v)} />
        <Stack relation="tight">
          <Slider label="Спрос или ценность" min={0} max={100} step={5} value={store.demandWeight} onValueChange={store.setDemandWeight} aria-label="Вес спроса" />
          <div className="vd-split"><span>Спрос {store.demandWeight}%</span><span>Ценность {100 - store.demandWeight}%</span></div>
        </Stack>
        <p className="vd-note">Польза = (спрос × вес + ценность × (1 − вес)) × уверенность. Запросы показывают, чего просят, а не что важно, поэтому ценность и уверенность считаем допущениями команды: их можно менять в карточке гипотезы</p>
      </Stack>
    </Accordion>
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
        <Slider label="Ценность для пользователя" showValue min={1} max={5} step={1} value={v.value} onValueChange={(n) => set({ value: n })} />
        <Slider label="Уверенность, %" showValue min={5} max={100} step={5} value={v.confidence} onValueChange={(n) => set({ confidence: n })} />
      </Form>
    </Dialog>
  );
}

export function Overview() {
  const store = useStore();
  const [view, setView] = useState('list');
  const [adding, setAdding] = useState(false);
  const list = store.order('perDay');
  const maxBenefit = Math.max(...store.hyps.map((h) => store.scores[h.id].benefit), 1);
  const maxReq = Math.max(...store.hyps.map((h) => h.requests));
  const points = store.hyps.map((h) => ({ id: h.id, name: h.name, x: h.days, y: (store.scores[h.id].benefit / maxBenefit) * 100, r: h.requests / maxReq, state: store.plan.includes(h.id) ? 'plan' : undefined }));
  return (
    <div className="vd-wrap vd-page">
      <section className="vd-hero">
        <h1 className="vd-h1">Что берём в работу?</h1>
        <p className="vd-lead">{plural(store.hyps.length, 'гипотеза', 'гипотезы', 'гипотез')} и ресурс {days(store.capacity)} на неделю. Сверху те, что дают больше пользы за день работы</p>
      </section>
      <div className="vd-cols">
        <div className="vd-col">
          <div className="vd-tools">
            <SegmentedControl label="Вид" options={VIEWS} value={view} onValueChange={setView} size="sm" showLabel={false} />
            {store.removed.length > 0 && <Button variant="ghost" size="sm" label={`Вернуть убранные (${store.removed.length})`} onClick={() => store.restoreHypotheses()} data-test-id="restore" />}
            <Button variant="secondary" size="sm" label="Добавить гипотезу" icon={<Icon name="Plus" size={20} />} onClick={() => setAdding(true)} data-test-id="add-hypothesis" />
          </div>
          {view === 'list' ? (
            <ol className="vd-list" data-test-id="list">
              {list.map((h, i) => <HypothesisRow key={h.id} h={h} rank={i + 1} recommended={store.best.ids.includes(h.id)} />)}
            </ol>
          ) : (
            <Card variant="surface" padding={4}>
              <BubbleChart points={points} capacity={store.capacity} onPick={(id) => go(`/h/${id}`)} />
              <p className="vd-note">Чем левее и выше, тем лучше: быстро и полезно. Размер — спрос. Закрашены гипотезы в плане</p>
            </Card>
          )}
        </div>
        <aside className="vd-side">
          <Recommendation />
          <Method />
        </aside>
      </div>
      <AddDialog open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
