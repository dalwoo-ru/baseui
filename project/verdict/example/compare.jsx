import { Button, IconButton } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Card } from '../../../src/components/Card.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { Dots, ShareBar } from '../components/meters.jsx';
import { go, href } from './util.js';
import { useStore } from './store.jsx';
import { days, num, VALUE_LABELS } from './core.js';

// the rows of the table: what is compared, how it is shown, and which one is better (the largest, or the smallest)
const ROWS = [
  { key: 'perDay', label: 'Польза в день', best: 'max', hint: 'Ожидаемая польза, делённая на дни', show: (h, s) => <b className="vd-num">{num(s.perDay, 1)}</b>, of: (h, s) => s.perDay },
  { key: 'benefit', label: 'Ожидаемая польза', best: 'max', hint: 'Из 100: спрос и ценность, умноженные на уверенность', show: (h, s) => <b>{num(s.benefit, 1)}</b>, of: (h, s) => s.benefit },
  { key: 'requests', label: 'Запросы за месяц', best: 'max', fact: true, show: (h, s, max) => <><b>{h.requests}</b><ShareBar share={(h.requests / max.requests) * 100} /></>, of: (h) => h.requests },
  { key: 'days', label: 'Оценка разработки', best: 'min', fact: true, show: (h) => <b>{days(h.days)}</b>, of: (h) => h.days },
  { key: 'value', label: 'Ценность', best: 'max', show: (h) => <><Dots value={h.value} label={`Ценность ${h.value} из 5`} /><span className="vd-sub">{VALUE_LABELS[h.value]}</span></>, of: (h) => h.value },
  { key: 'confidence', label: 'Уверенность', best: 'max', show: (h) => <b>{Math.round(h.confidence)}%</b>, of: (h) => h.confidence },
];

export function Compare() {
  const store = useStore();
  const hyps = store.compare.map((id) => store.byId(id)).filter(Boolean);
  if (hyps.length < 2) {
    const top = store.order('perDay').slice(0, 3).map((h) => h.id);
    return (
      <div className="vd-wrap vd-page">
        <Status status="neutral" icon={<Icon name="Columns01" size={28} />} title="Выберите гипотезы для сравнения" description="Отметьте «Сравнить» у двух-четырёх гипотез в списке, и они встанут рядом: срок, польза и допущения в одной таблице" actionLabel="Сравнить три лучших" onAction={() => store.setCompare(top)} />
        <p className="vd-center"><a className="vd-link" href={href('/')}>К списку гипотез</a></p>
      </div>
    );
  }
  const max = { requests: Math.max(...hyps.map((h) => h.requests)) };
  const winners = {};
  for (const row of ROWS) {
    const values = hyps.map((h) => row.of(h, store.scores[h.id]));
    const target = row.best === 'max' ? Math.max(...values) : Math.min(...values);
    winners[row.key] = values.every((v) => v === target) ? [] : hyps.filter((h, i) => values[i] === target).map((h) => h.id);
  }
  const bestPerDay = hyps.find((h) => winners.perDay.includes(h.id)) || hyps[0];
  const bestBenefit = hyps.find((h) => winners.benefit.includes(h.id)) || hyps[0];
  const overflow = hyps.filter((h) => h.days > store.capacity);
  const together = hyps.reduce((n, h) => n + h.days, 0);
  const cols = hyps.length;
  return (
    <div className="vd-wrap vd-page">
      <header className="vd-head">
        <Stack relation="tight">
          <span className="vd-eyebrow">Сравнение</span>
          <h1 className="vd-h2">{hyps.map((h) => h.name).join(' · ')}</h1>
        </Stack>
        <Button variant="ghost" size="sm" label="Очистить" onClick={() => store.setCompare([])} />
      </header>
      <Card variant="surface" padding={5} data-test-id="verdict-line">
        <p className="vd-verdict">
          {bestPerDay === bestBenefit
            ? <>Лучший по пользе и по скорости окупаемости — <b>{bestPerDay.name}</b>.</>
            : <>Быстрее всего окупается <b>{bestPerDay.name}</b> ({num(store.scores[bestPerDay.id].perDay, 1)} в день), а больше всего пользы даёт <b>{bestBenefit.name}</b> ({num(store.scores[bestBenefit.id].benefit)}).</>}
          {' '}Вместе они требуют {days(together)}{together > store.capacity ? `, это больше ресурса (${days(store.capacity)}): придётся выбирать` : `, это укладывается в ресурс (${days(store.capacity)})`}
          {overflow.length > 0 && <> {overflow.map((h) => h.name).join(', ')} не помещается в неделю даже в одиночку.</>}
        </p>
      </Card>
      <div className="vd-table" style={{ '--cols': cols }} role="table" aria-label="Сравнение гипотез" data-test-id="compare-table">
        <div className="vd-trow vd-trow--head" role="row">
          <span role="columnheader" className="vd-tlabel" />
          {hyps.map((h) => (
            <span key={h.id} role="columnheader" className="vd-thead">
              <a href={href(`/h/${h.id}`)} className="vd-row__name">{h.name}</a>
              <Badge size="sm" variant="secondary" label={h.kind} />
              <IconButton variant="ghost" size="sm" label={`Убрать ${h.name} из сравнения`} icon={<Icon name="XClose" size={16} />} onClick={() => store.toggleCompare(h.id)} />
            </span>
          ))}
        </div>
        {ROWS.map((row) => (
          <div key={row.key} className="vd-trow" role="row" data-key={row.key}>
            <span role="rowheader" className="vd-tlabel">{row.label}{!row.fact && row.key !== 'perDay' && row.key !== 'benefit' && <i className="vd-assume">допущение</i>}</span>
            {hyps.map((h) => {
              const s = store.scores[h.id];
              const win = winners[row.key].includes(h.id);
              return <span key={h.id} role="cell" className="vd-tcell" data-win={win || undefined}>{row.show(h, s, max)}{win && <Badge size="sm" variant="accent-light" label="лучше" />}</span>;
            })}
          </div>
        ))}
        <div className="vd-trow" role="row">
          <span role="rowheader" className="vd-tlabel">В ресурс на неделю</span>
          {hyps.map((h) => <span key={h.id} role="cell" className="vd-tcell">{h.days <= store.capacity ? <Badge size="sm" variant="success-light" label="Помещается" /> : <Badge size="sm" variant="warning-light" label="Не помещается" />}</span>)}
        </div>
        <div className="vd-trow vd-trow--act" role="row">
          <span role="rowheader" className="vd-tlabel" />
          {hyps.map((h) => {
            const inPlan = store.plan.includes(h.id);
            return <span key={h.id} role="cell" className="vd-tcell"><Button variant="secondary" size="md" label={inPlan ? 'Убрать из плана' : 'В план'} icon={<Icon name={inPlan ? 'Minus' : 'Plus'} size={20} />} onClick={() => store.togglePlan(h.id)} data-test-id={`compare-plan-${h.id}`} /></span>;
          })}
        </div>
      </div>
      {store.plan.length > 0 && <div className="vd-center"><Button variant="primary" size="lg" label="Зафиксировать решение" endContent={<Icon name="ArrowRight" size={20} />} onClick={() => go('/decide')} /></div>}
    </div>
  );
}
