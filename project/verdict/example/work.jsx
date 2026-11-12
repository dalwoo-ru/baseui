import { Button } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Table, proportional, pixel } from '../../../src/components/Table.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { go, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { days, dateRu } from './core.js';
import { Panel } from './panel.jsx';

/** In work: the hypotheses of the decisions that are being carried out, a task each. The result of a decision is written in the Decisions. */
export function Work() {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const today = new Date().toISOString().slice(0, 10);
  const tasks = store.decisions.filter((d) => d.outcome === 'open').flatMap((d) => d.plan.map((id) => ({ key: `${d.id}:${id}`, id, d, snap: d.snapshot.find((s) => s.id === id) })).filter((t) => t.snap));
  const due = (d) => d.review && d.review <= today;
  const all = [
    { key: 'name', header: 'Задача', width: proportional(3, { minWidth: 160 }), renderCell: (t) => <span className="vd-row__name">{t.snap.name}</span> },
    { key: 'decision', header: 'Решение', width: proportional(3, { minWidth: 160 }), renderCell: (t) => <span className="vd-dim">{t.d.title}</span> },
    { key: 'days', header: 'Сложность', align: 'end', width: pixel(mobile ? 90 : 120), renderCell: (t) => days(t.snap.days) },
    { key: 'at', header: 'Взяли', sortable: true, sortValue: (t) => t.d.at, width: pixel(150), renderCell: (t) => <span className="vd-dim">{dateRu(t.d.at)}</span> },
    { key: 'review', header: 'Проверка', sortable: true, sortValue: (t) => t.d.review || '', width: pixel(190), renderCell: (t) => (due(t.d) ? <Badge size="sm" variant="warning-light" icon={<Icon name="Clock" size={14} />} label="Пора проверить" /> : <span className="vd-dim">{t.d.review ? dateRu(t.d.review) : '—'}</span>) },
    { key: 'act', header: '', align: 'end', width: pixel(mobile ? 120 : 140), renderCell: (t) => <span onClick={(e) => e.stopPropagation()} role="presentation"><Button variant="secondary" size="sm" label="Результат" onClick={() => go(`/decisions/${t.d.id}`)} data-test-id="task-result" /></span> },
  ];
  const columns = all.filter((c) => (mobile ? ['name', 'act'].includes(c.key) : true));
  return (
    <div className="vd-wrap vd-page">
      <header className="vd-head"><h1 className="vd-h2">В работе</h1></header>
      <Panel>
        {tasks.length === 0
          ? <Status status="neutral" icon={<Icon name="Flag01" size={28} />} title="Ничего не в работе" actionLabel="К гипотезам" onAction={() => go('/')} />
          : <Table caption="В работе" data={tasks} columns={columns} rowKey="key" hoverable framed={false} defaultSort={{ key: 'at', direction: 'desc' }} onRowClick={(t) => go(store.byId(t.id) ? `/h/${t.id}` : `/decisions/${t.d.id}`)} data-test-id="work" />}
      </Panel>
    </div>
  );
}
