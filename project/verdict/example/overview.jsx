import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Card } from '../../../src/components/Card.jsx';
import { Checkbox } from '../../../src/components/Checkbox.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { SelectInput } from '../../../src/components/SelectInput.jsx';
import { TokenGroup } from '../../../src/components/TokenGroup.jsx';
import { Slider } from '../../../src/components/Slider.jsx';
import { NumberInput } from '../../../src/components/NumberInput.jsx';
import { Hint } from '../../../src/components/Hint.jsx';
import { Stack, Group } from '../../../src/components/Layout.jsx';
import { Dialog } from '../../../src/components/Dialog.jsx';
import { Form, FormRow } from '../../../src/components/Form.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { CapacityBar } from '../components/capacitybar.jsx';
import { BubbleChart } from '../components/bubblechart.jsx';
import { Dots, ShareBar } from '../components/meters.jsx';
import { go, href, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { SORTS, days, num, plural, bestPlans, stabilityWord } from './core.js';

const VIEWS = [{ value: 'list', label: 'Список', icon: <Icon name="List" size={20} /> }, { value: 'map', label: 'Карта', icon: <Icon name="BarChart01" size={20} /> }];
const SORT_OPTIONS = Object.entries(SORTS).map(([value, s]) => ({ value, label: s.label }));

/** One hypothesis: what it costs, what it is worth, how sure the team is, and the two things to do with it. */
function HypothesisRow({ h, rank, recommended }) {
  const store = useStore();
  const s = store.scores[h.id];
  const inPlan = store.plan.includes(h.id);
  const comparing = store.compare.includes(h.id);
  const maxReq = Math.max(...store.hyps.map((x) => x.requests));
  return (
    <li className="vd-row" data-plan={inPlan || undefined} data-test-id={`row-${h.id}`}>
      <span className="vd-row__rank" aria-hidden="true">{rank}</span>
      <div>
        <div className="vd-row__head">
          <a className="vd-row__name" href={href(`/h/${h.id}`)}>{h.name}</a>
          <span className="vd-row__tags">
            <Badge size="sm" variant="secondary" label={h.kind} />
            {recommended && <Badge size="sm" variant="accent-light" icon={<Icon name="Stars01" size={14} />} label="В рекомендации" />}
            {inPlan && <Badge size="sm" variant="accent" icon={<Icon name="Check" size={14} />} label="В плане" />}
          </span>
        </div>
      </div>
      <dl className="vd-row__facts">
        <div><dt>Запросы</dt><dd><b>{h.requests}</b><ShareBar share={(h.requests / maxReq) * 100} label={`${h.requests} запросов`} /></dd></div>
        <div><dt>Оценка</dt><dd><b>{days(h.days)}</b></dd></div>
        <div><dt>Ценность</dt><dd><Dots value={h.value} label={`Ценность ${h.value} из 5`} /></dd></div>
        <div><dt>Уверенность</dt><dd><b>{Math.round(h.confidence)}%</b></dd></div>
      </dl>
      <div className="vd-row__score" title={`Польза ${num(s.benefit)} при ${days(h.days)}`}>
        <span className="vd-num">{num(s.perDay, 1)}</span>
        <span className="vd-row__unit">польза в день</span>
      </div>
      <div className="vd-row__act">
        <Checkbox size="sm" label="Сравнить" checked={comparing} onCheckedChange={() => store.toggleCompare(h.id)} disabled={!comparing && store.compare.length >= 4} data-test-id={`compare-${h.id}`} />
        <Button variant="secondary" size="sm" label={inPlan ? 'Убрать из плана' : 'В план'} icon={<Icon name={inPlan ? 'Minus' : 'Plus'} size={20} />} onClick={() => store.togglePlan(h.id)} data-test-id={`plan-${h.id}`} />
      </div>
    </li>
  );
}

/** The advice: the plan with the most benefit that fits the week, how much to trust it, and the other plans that were close. */
function Recommendation() {
  const store = useStore();
  const { best, hyps, scores, capacity } = store;
  const alts = bestPlans(hyps, scores, capacity, 3).filter((p) => p.ids.slice().sort().join() !== best.ids.slice().sort().join()).slice(0, 2);
  const names = (ids) => ids.map((id) => store.byId(id)?.name).filter(Boolean);
  const same = best.ids.length === store.plan.length && best.ids.every((id) => store.plan.includes(id));
  const share = Math.round(store.stability.share * 100);
  const mine = store.planTotals;
  if (!best.ids.length) {
    return <Card variant="surface" padding={5}><Stack relation="related"><h2 className="vd-h3">Рекомендация</h2><p className="vd-text">Ни одна гипотеза не укладывается в ресурс {days(capacity)}. Увеличьте ресурс или разбейте самую короткую на части</p></Stack></Card>;
  }
  return (
    <Card variant="surface" padding={5} data-test-id="recommendation">
      <Stack relation="group">
        <Group titleGap="tight" title={<span className="vd-eyebrow">Рекомендация на {days(capacity)}</span>} titleAs="div">
          <ul className="vd-chips">{names(best.ids).map((n) => <li key={n}>{n}</li>)}</ul>
        </Group>
        <CapacityBar capacity={capacity} items={best.ids.map((id) => ({ id, name: store.byId(id).name, days: store.byId(id).days }))} />
        <dl className="vd-kpis">
          <div><dt>Ожидаемая польза</dt><dd><span className="vd-num vd-num--lg">{num(best.benefit)}</span></dd></div>
          <div>
            <dt>Устойчивость <Hint label="Что такое устойчивость" content={`Мы ${store.stability.runs} раз слегка меняем допущения: вес спроса от 20% до 80%, ценность на единицу, уверенность на 20 пунктов. Если рекомендация почти не меняется, ей можно доверять. Сейчас она сохраняется в ${share}% проверок`} /></dt>
            <dd><span className="vd-num vd-num--lg">{share}%</span><span className="vd-kpis__note">{stabilityWord(store.stability.share)}</span></dd>
          </div>
        </dl>
        {alts.length > 0 && (
          <Group titleGap="tight" title={<span className="vd-eyebrow">Что было близко</span>} titleAs="div">
            <ul className="vd-alts">
              {alts.map((p) => (
                <li key={p.ids.join()} className="vd-alt">
                  <span className="vd-alt__what">{names(p.ids).join(' + ')}</span>
                  <span className="vd-alt__meta">{days(p.days)} · польза {num(p.benefit)} <i data-neg>{num(p.benefit - best.benefit)}</i></span>
                  <Button variant="ghost" size="xsm" label="Взять этот" onClick={() => store.setPlan(p.ids)} />
                </li>
              ))}
            </ul>
          </Group>
        )}
        {store.plan.length > 0 && !same && <p className="vd-note">Ваш план даёт {num(mine.benefit)} пользы{mine.benefit < best.benefit ? `, на ${num(best.benefit - mine.benefit)} меньше рекомендации` : ', это больше рекомендации (пересчитайте допущения)'}</p>}
        <Stack relation="tight">
          <Button variant={same ? 'secondary' : 'primary'} size="lg" label={same ? 'Рекомендация уже в плане' : 'Взять рекомендацию в план'} icon={<Icon name={same ? 'Check' : 'Stars01'} size={20} />} onClick={() => store.setPlan(best.ids)} data-test-id="take-best" />
          {store.plan.length > 0 && <Button variant="secondary" size="lg" label="Зафиксировать решение" endContent={<Icon name="ArrowRight" size={20} />} onClick={() => go('/decide')} />}
        </Stack>
      </Stack>
    </Card>
  );
}

/** The two things the team sets: the capacity of the week and how much the demand counts against the value. */
function Method() {
  const store = useStore();
  return (
    <Card variant="surface" padding={5}>
      <Stack relation="group">
        <h2 className="vd-h3">Как считаем</h2>
        <NumberInput label="Ресурс на неделю, дней" size="sm" min={0.5} max={30} step={0.5} value={store.capacity} onValueChange={(v) => v !== '' && v != null && store.setCapacity(v)} />
        <Stack relation="tight">
          <Slider label="Спрос или ценность" min={0} max={100} step={5} value={store.demandWeight} onValueChange={store.setDemandWeight} aria-label="Вес спроса" />
          <div className="vd-split"><span>Спрос {store.demandWeight}%</span><span>Ценность {100 - store.demandWeight}%</span></div>
        </Stack>
        <p className="vd-note">Польза = (спрос × вес + ценность × (1 − вес)) × уверенность. Запросы показывают, чего просят, а не что важно: поэтому ценность и уверенность — допущения команды, их можно менять в карточке гипотезы</p>
      </Stack>
    </Card>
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
  const mobile = useMedia('(max-width: 767px)');
  const [view, setView] = useState('list');
  const [sort, setSort] = useState('perDay');
  const [kind, setKind] = useState('all');
  const [adding, setAdding] = useState(false);
  const kinds = [...new Set(store.hyps.map((h) => h.kind))];
  const list = store.order(sort).filter((h) => kind === 'all' || h.kind === kind);
  const maxBenefit = Math.max(...store.hyps.map((h) => store.scores[h.id].benefit), 1);
  const maxReq = Math.max(...store.hyps.map((h) => h.requests));
  const points = store.hyps.map((h) => ({ id: h.id, name: h.name, x: h.days, y: (store.scores[h.id].benefit / maxBenefit) * 100, r: h.requests / maxReq, state: store.plan.includes(h.id) ? 'plan' : store.compare.includes(h.id) ? 'compare' : undefined }));
  return (
    <div className="vd-wrap vd-page">
      <div className="vd-intro">
      <section className="vd-hero">
        <span className="vd-eyebrow">Планирование на следующую неделю</span>
        <h1 className="vd-h1">Что берём в работу?</h1>
        <p className="vd-lead">{plural(store.hyps.length, 'гипотеза', 'гипотезы', 'гипотез')} и ресурс {days(store.capacity)} разработки. Запросы показывают спрос, но не ценность: сравните гипотезы по пользе и сроку, выберите набор на неделю и зафиксируйте, почему именно он</p>
      </section>
      <ol className="vd-steps" aria-label="Как принять решение">
        <li data-done={store.compare.length > 1 || undefined}><b>1</b><span><a href={href('/compare')}>Сравните</a><i>{store.compare.length > 1 ? `${store.compare.length} в сравнении` : 'отметьте две-четыре гипотезы'}</i></span></li>
        <li data-done={store.plan.length > 0 || undefined}><b>2</b><span>Выберите<i>{store.plan.length ? `в плане ${days(store.planTotals.days)} из ${days(store.capacity)}` : 'что влезает в неделю'}</i></span></li>
        <li data-done={store.decisions.length > 1 || undefined}><b>3</b><span><a href={href('/decide')}>Зафиксируйте</a><i>причины и признак успеха</i></span></li>
      </ol>
      </div>
      <div className="vd-cols">
        <div className="vd-col">
          <div className="vd-tools">
            <SegmentedControl label="Вид" options={VIEWS} value={view} onValueChange={setView} size="sm" showLabel={!mobile} />
            {view === 'list' && (mobile
              ? <SelectInput label="Сортировка" options={SORT_OPTIONS} value={sort} onValueChange={setSort} size="sm" />
              : <SegmentedControl label="Сортировка" options={SORT_OPTIONS} value={sort} onValueChange={setSort} size="sm" />)}
            {store.removed.length > 0 && <Button variant="ghost" size="sm" label={`Вернуть убранные (${store.removed.length})`} onClick={() => store.restoreHypotheses()} data-test-id="restore" />}
            <Button variant="secondary" size="sm" label="Добавить гипотезу" icon={<Icon name="Plus" size={20} />} onClick={() => setAdding(true)} data-test-id="add-hypothesis" />
          </div>
          {kinds.length > 1 && view === 'list' && (
            <TokenGroup size="sm" aria-label="Тип гипотезы" value={[kind]} onValueChange={(v) => setKind(v[v.length - 1] || 'all')} options={[{ value: 'all', label: 'Все' }, ...kinds.map((k) => ({ value: k, label: k }))]} />
          )}
          {view === 'list' ? (
            list.length ? (
              <ol className="vd-list" data-test-id="list">
                {list.map((h, i) => <HypothesisRow key={h.id} h={h} rank={store.order(sort).indexOf(h) + 1} recommended={store.best.ids.includes(h.id)} />)}
              </ol>
            ) : <p className="vd-note">В этой группе пока нет гипотез</p>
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
