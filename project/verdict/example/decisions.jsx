import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Drawer } from '../../../src/components/Drawer.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { SelectInput } from '../../../src/components/SelectInput.jsx';
import { AlertDialog } from '../../../src/components/AlertDialog.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { Table, proportional, pixel } from '../../../src/components/Table.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { Panel } from './panel.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { go, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { OUTCOMES, days, num, dateRu, decisionMarkdown, valueName, confidenceName } from './core.js';

const OUTCOME_OPTIONS = Object.entries(OUTCOMES).map(([value, label]) => ({ value, label }));
const OUTCOME_BADGE = { open: 'secondary', confirmed: 'success-light', rejected: 'critical-light', revisit: 'warning-light' };
const today = () => new Date().toISOString().slice(0, 10);
const isDue = (d) => d.outcome === 'open' && d.review && d.review <= today();

/** One choice out of a few: a segmented control, and a select on a phone where the options do not fit in a row. */
function Switch({ label, labelPlacement, options, value, onValueChange }) {
  const mobile = useMedia('(max-width: 767px)');
  return mobile
    ? <SelectInput label={label} options={options} value={value} onValueChange={onValueChange} size="sm" />
    : <SegmentedControl label={label} labelPlacement={labelPlacement} options={options} value={value} onValueChange={onValueChange} size="sm" />;
}

/** One decision in full: why, how it is checked, why not the rest, what the numbers were, and how it ended. */
function DecisionDrawer({ id }) {
  const store = useStore();
  const { toast } = useToast();
  const mobile = useMedia('(max-width: 767px)');
  const [removing, setRemoving] = useState(false);
  const d = store.decisions.find((x) => x.id === id);
  const close = () => go('/decisions');
  if (!d) {
    return (
      <Drawer open onOpenChange={(o) => !o && close()} side={mobile ? 'bottom' : 'right'} title="Решения нет">
        <Status status="neutral" title="Такого решения нет" actionLabel="К решениям" onAction={close} />
      </Drawer>
    );
  }
  const chosen = d.snapshot.filter((s) => d.plan.includes(s.id));
  const rest = d.snapshot.filter((s) => !d.plan.includes(s.id));
  const copy = async () => {
    try { await navigator.clipboard.writeText(decisionMarkdown(d)); toast({ message: 'Скопировано', status: 'success' }); } catch { toast({ message: 'Не удалось скопировать', status: 'error' }); }
  };
  return (
    <Drawer
      open onOpenChange={(o) => !o && close()} side={mobile ? 'bottom' : 'right'}
      title={d.title} subtitle={dateRu(d.at)}
      primaryAction={<Button variant="primary" label="Скопировать текст" icon={<Icon name="Copy01" size={20} />} onClick={copy} />}
      secondaryAction={<Button variant="secondary" label="Удалить" icon={<Icon name="Trash01" size={20} />} onClick={() => setRemoving(true)} />}
    >
      <Stack relation="group">
        <ul className="vd-chips">{chosen.map((s) => <li key={s.id}>{s.name}</li>)}</ul>
        <p className="vd-text vd-quote" data-user-content>{d.rationale}</p>
        <dl className="vd-kpis vd-kpis--row">
          <div><dt>В плане</dt><dd><b>{days(d.days)}</b> из {days(d.capacity)}</dd></div>
          <div><dt>Ожидаемая польза</dt><dd><b>{num(d.benefit)}</b></dd></div>
          {d.metric && <div><dt>Признак успеха</dt><dd>{d.metric}</dd></div>}
          {d.review && <div><dt>Проверим</dt><dd>{dateRu(d.review)}</dd></div>}
        </dl>
        <Stack relation="related">
          <Switch label="Что вышло" labelPlacement="outside" options={OUTCOME_OPTIONS} value={d.outcome} onValueChange={(v) => store.setOutcome(d.id, v)} />
          {d.outcome !== 'open' && <TextInput label="Что узнали" labelPlacement="outside" size="sm" value={d.note || ''} onChange={(e) => store.setOutcome(d.id, d.outcome, e.target.value)} />}
        </Stack>
        {rest.length > 0 && (
          <section className="vd-part">
            <h3 className="vd-h4">Почему не остальное</h3>
            <ul className="vd-why">{rest.map((s) => <li key={s.id}><b>{s.name}</b><span>{d.rejected?.[s.id] || '—'}</span></li>)}</ul>
          </section>
        )}
        {d.risks && <p className="vd-text"><b>Риски.</b> {d.risks}</p>}
        <table className="vd-snap">
          <caption>Допущения на момент решения</caption>
          <thead><tr><th scope="col">Гипотеза</th><th scope="col">Запросы</th><th scope="col">Дни</th><th scope="col">Ценность</th><th scope="col">Увер.</th><th scope="col">Польза</th></tr></thead>
          <tbody>{d.snapshot.map((s) => <tr key={s.id} data-chosen={d.plan.includes(s.id) || undefined}><th scope="row">{s.name}</th><td>{s.requests ?? '—'}</td><td>{s.days}</td><td>{valueName(s.value)}</td><td>{confidenceName(s.confidence)}</td><td>{num(s.benefit)}</td></tr>)}</tbody>
        </table>
      </Stack>
      <AlertDialog open={removing} onOpenChange={setRemoving} title="Удалить решение?" description={`«${d.title}» исчезнет из списка`} confirmLabel="Удалить" cancelLabel="Отмена" destructive onConfirm={() => { store.removeDecision(d.id); setRemoving(false); close(); toast({ message: 'Решение удалено', status: 'success' }); }} />
    </Drawer>
  );
}

/** The decisions as a table: when, what, what was taken, how it ended, and when to look again. */
export function Decisions({ openId }) {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const [filter, setFilter] = useState('all');
  const data = store.decisions.filter((d) => filter === 'all' || d.outcome === filter);
  const names = (d) => d.snapshot.filter((s) => d.plan.includes(s.id)).map((s) => s.name).join(', ');
  const all = [
    { key: 'at', header: 'Дата', sortable: true, sortValue: (d) => d.at, width: pixel(150), renderCell: (d) => <span className="vd-dim">{dateRu(d.at)}</span> },
    { key: 'title', header: 'Решение', width: proportional(3, { minWidth: 150 }), renderCell: (d) => <span className="vd-row__name">{d.title}</span> },
    { key: 'taken', header: 'Взяли', renderCell: (d) => <span className="vd-dim">{names(d)}</span> },
    { key: 'note', header: 'Что получилось', width: proportional(3, { minWidth: 180 }), renderCell: (d) => (d.note ? <span data-user-content>{d.note}</span> : <span className="vd-dim">Пока неизвестно</span>) },
    { key: 'outcome', header: 'Итог', sortable: true, sortValue: (d) => d.outcome, width: pixel(mobile ? 120 : 160), renderCell: (d) => <Badge size="sm" variant={OUTCOME_BADGE[d.outcome]} label={OUTCOMES[d.outcome]} /> },
    { key: 'review', header: 'Проверка', sortable: true, sortValue: (d) => d.review || '', width: pixel(190), renderCell: (d) => (isDue(d) ? <Badge size="sm" variant="warning-light" icon={<Icon name="Clock" size={14} />} label="Пора проверить" /> : <span className="vd-dim">{d.review ? dateRu(d.review) : '—'}</span>) },
  ];
  const columns = mobile ? all.filter((c) => ['title', 'outcome'].includes(c.key)) : all;
  return (
    <div className="vd-wrap vd-page">
      <header className="vd-head"><h1 className="vd-h2">Решения</h1></header>
      {store.decisions.length === 0 ? (
        <Panel><Status status="neutral" icon={<Icon name="Flag01" size={28} />} title="Решений пока нет" actionLabel="К гипотезам" onAction={() => go('/')} /></Panel>
      ) : (
        <Panel start={<Switch label="Итог" options={[{ value: 'all', label: 'Все' }, ...OUTCOME_OPTIONS]} value={filter} onValueChange={setFilter} />}>
          <Table caption="Решения" data={data} columns={columns} hoverable framed={false} defaultSort={{ key: 'at', direction: 'desc' }} onRowClick={(d) => go(`/decisions/${d.id}`)} emptyState="Нет решений с таким итогом" data-test-id="decisions" />
        </Panel>
      )}
      {openId && <DecisionDrawer key={openId} id={openId} />}
    </div>
  );
}
