import { useState, useEffect, useRef } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Card } from '../../../src/components/Card.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { SelectInput } from '../../../src/components/SelectInput.jsx';
import { AlertDialog } from '../../../src/components/AlertDialog.jsx';
import { Accordion } from '../../../src/components/Accordion.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { go, href, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { OUTCOMES, days, num, plural, dateRu, decisionMarkdown } from './core.js';

const OUTCOME_OPTIONS = Object.entries(OUTCOMES).map(([value, label]) => ({ value, label }));
const OUTCOME_BADGE = { open: 'secondary', confirmed: 'success-light', rejected: 'critical-light', revisit: 'warning-light' };

function DecisionCard({ d, open }) {
  const store = useStore();
  const { toast } = useToast();
  const [removing, setRemoving] = useState(false);
  const ref = useRef(null);
  useEffect(() => { if (open) ref.current?.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, [open]);
  const chosen = d.snapshot.filter((s) => d.plan.includes(s.id));
  const rest = d.snapshot.filter((s) => !d.plan.includes(s.id));
  const copy = async () => {
    try { await navigator.clipboard.writeText(decisionMarkdown(d)); toast({ message: 'Скопировано: можно вставить в документ или чат', status: 'success' }); } catch { toast({ message: 'Не удалось скопировать', status: 'error' }); }
  };
  const due = d.outcome === 'open' && d.review && d.review <= new Date().toISOString().slice(0, 10);
  return (
    <li ref={ref} className="vd-decision" data-fresh={open || undefined} data-test-id={`decision-${d.id}`}>
      <Card variant="surface" padding={5}>
        <Stack relation="group">
          <header className="vd-dhead">
            <Stack relation="tight">
              <span className="vd-eyebrow">{dateRu(d.at)}</span>
              <h2 className="vd-h3">{d.title}</h2>
            </Stack>
            <span className="vd-dbadges">
              {due && <Badge size="sm" variant="warning-light" icon={<Icon name="Clock" size={14} />} label="Пора проверить" />}
              <Badge size="sm" variant={OUTCOME_BADGE[d.outcome]} label={OUTCOMES[d.outcome]} />
            </span>
          </header>
          <ul className="vd-chips">{chosen.map((s) => <li key={s.id}>{s.name}</li>)}</ul>
          <p className="vd-text vd-quote" data-user-content>{d.rationale}</p>
          <dl className="vd-kpis vd-kpis--row">
            <div><dt>В плане</dt><dd><b>{days(d.days)}</b> из {days(d.capacity)}</dd></div>
            <div><dt>Ожидаемая польза</dt><dd><b>{num(d.benefit)}</b></dd></div>
            {d.metric && <div><dt>Признак успеха</dt><dd>{d.metric}</dd></div>}
            {d.review && <div><dt>Проверим</dt><dd>{dateRu(d.review)}</dd></div>}
          </dl>
          <Accordion title="Подробности: почему не остальное и допущения" headingLevel={3} defaultOpen={open}>
            <Stack relation="related">
              {rest.length > 0 && (
                <ul className="vd-why">
                  {rest.map((s) => <li key={s.id}><b>{s.name}</b><span>{d.rejected?.[s.id] || '—'}</span></li>)}
                </ul>
              )}
              {d.risks && <p className="vd-text"><b>Риски.</b> {d.risks}</p>}
              <table className="vd-snap">
                <caption>Допущения на момент решения (вес спроса {d.weights?.demandWeight ?? 50}%)</caption>
                <thead><tr><th scope="col">Гипотеза</th><th scope="col">Запросы</th><th scope="col">Дни</th><th scope="col">Ценность</th><th scope="col">Увер.</th><th scope="col">Польза</th></tr></thead>
                <tbody>{d.snapshot.map((s) => <tr key={s.id} data-chosen={d.plan.includes(s.id) || undefined}><th scope="row">{s.name}</th><td>{s.requests}</td><td>{s.days}</td><td>{s.value}</td><td>{Math.round(s.confidence)}%</td><td>{num(s.benefit)}</td></tr>)}</tbody>
              </table>
            </Stack>
          </Accordion>
          <Stack relation="related">
            <Switch label="Что вышло" labelPlacement="outside" options={OUTCOME_OPTIONS} value={d.outcome} onValueChange={(v) => store.setOutcome(d.id, v)} />
            {d.outcome !== 'open' && <TextInput label="Что узнали" labelPlacement="outside" size="sm" value={d.note || ''} onChange={(e) => store.setOutcome(d.id, d.outcome, e.target.value)} caption="Одно-два предложения: это попадёт в разбор решения" />}
          </Stack>
          <div className="vd-dact">
            <Button variant="secondary" size="sm" label="Скопировать текст" icon={<Icon name="Copy01" size={20} />} onClick={copy} />
            <Button variant="ghost" size="sm" label="Удалить" icon={<Icon name="Trash01" size={20} />} onClick={() => setRemoving(true)} />
          </div>
        </Stack>
      </Card>
      <AlertDialog open={removing} onOpenChange={setRemoving} title="Удалить решение?" description={`«${d.title}» исчезнет из журнала. Это нельзя отменить`} confirmLabel="Удалить" cancelLabel="Отмена" destructive onConfirm={() => { store.removeDecision(d.id); setRemoving(false); toast({ message: 'Решение удалено' }); go('/log'); }} />
    </li>
  );
}

/** One choice out of a few: a segmented control, and a select on a phone where the options do not fit in a row. */
function Switch({ label, labelPlacement, options, value, onValueChange }) {
  const mobile = useMedia('(max-width: 767px)');
  return mobile
    ? <SelectInput label={label} options={options} value={value} onValueChange={onValueChange} size="sm" />
    : <SegmentedControl label={label} labelPlacement={labelPlacement} options={options} value={value} onValueChange={onValueChange} size="sm" />;
}

/** What to look at next: the decisions whose review is near or past, and how the decisions ended. */
function Upcoming() {
  const store = useStore();
  const today = new Date().toISOString().slice(0, 10);
  const open = store.decisions.filter((d) => d.outcome === 'open' && d.review).sort((a, b) => a.review.localeCompare(b.review));
  const counts = Object.keys(OUTCOMES).map((k) => [k, store.decisions.filter((d) => d.outcome === k).length]);
  const left = (d) => Math.round((new Date(d.review).getTime() - new Date(today).getTime()) / 864e5);
  return (
    <Card variant="surface" padding={5}>
      <Stack relation="group">
        <h2 className="vd-h3">Пора вернуться</h2>
        {open.length ? (
          <ul className="vd-upcoming">
            {open.map((d) => (
              <li key={d.id}>
                <a href={href(`/log/${d.id}`)}>{d.title}</a>
                <i data-due={left(d) <= 0 || undefined}>{left(d) <= 0 ? 'проверка просрочена' : `проверим через ${plural(left(d), 'день', 'дня', 'дней')}`}</i>
              </li>
            ))}
          </ul>
        ) : <p className="vd-note">Все решения проверены. Новое решение появится здесь с датой проверки</p>}
        <dl className="vd-outcomes">{counts.map(([k, n]) => <div key={k}><dt>{OUTCOMES[k]}</dt><dd>{n}</dd></div>)}</dl>
      </Stack>
    </Card>
  );
}

export function Log({ openId }) {
  const store = useStore();
  const [filter, setFilter] = useState('all');
  const list = store.decisions.filter((d) => filter === 'all' || d.outcome === filter);
  return (
    <div className="vd-wrap vd-page">
      <header className="vd-head">
        <Stack relation="tight">
          <span className="vd-eyebrow">Журнал решений</span>
          <h1 className="vd-h2">Почему мы делаем именно это</h1>
        </Stack>
        <Switch label="Фильтр" options={[{ value: 'all', label: 'Все' }, ...OUTCOME_OPTIONS]} value={filter} onValueChange={setFilter} />
      </header>
      {store.decisions.length === 0 ? (
        <Status status="neutral" icon={<Icon name="Flag01" size={28} />} title="Решений пока нет" description="Выберите гипотезы на неделю и зафиксируйте решение с обоснованием: оно появится здесь" actionLabel="К гипотезам" onAction={() => go('/')} />
      ) : list.length === 0 ? (
        <p className="vd-note">Нет решений с таким итогом</p>
      ) : (
        <div className="vd-cols">
          <ol className="vd-dlist" data-test-id="log">{list.map((d) => <DecisionCard key={d.id} d={d} open={d.id === openId} />)}</ol>
          <aside className="vd-side"><Upcoming /></aside>
        </div>
      )}
    </div>
  );
}
