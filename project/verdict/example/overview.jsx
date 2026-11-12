import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Table, pixel } from '../../../src/components/Table.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { go, href, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { confidenceName, valueName, isUnrated, NOT_RATED, days, num, VERDICTS, PENDING } from './core.js';
import { AddDialog } from './add-dialog.jsx';
import { Panel } from './panel.jsx';
import { Emoji } from './emoji.jsx';


/** The hypotheses as a table: a row each, the facts and the score as columns, the checkbox puts a row in the plan. */
function HypothesisTable({ pendingOnly }) {
  const store = useStore();
  const [sort, setSort] = useState({ key: 'perDay', direction: 'desc' });
  const data = store.hyps.filter((h) => !pendingOnly || !h.verdict).map((h) => ({ ...h, perDay: store.scores[h.id].perDay }));
  const mobile = useMedia('(max-width: 767px)');
  const all = [
    { key: 'name', header: 'Гипотеза', sortable: true, renderCell: (h) => <span className="vd-clamp vd-row__name"><span><span><Emoji value={h.emoji} />{h.name}</span>{mobile && isUnrated(h) && <span className="vd-dim vd-row__sub">{NOT_RATED}</span>}</span></span> },
    { key: 'requests', header: 'Запросы', sortable: true, align: 'end', width: pixel(100), sortValue: (h) => h.requests ?? -1, renderCell: (h) => (h.requests == null ? <span className="vd-dim">Нет данных</span> : h.requests) },
    { key: 'days', header: 'Сложность', sortable: true, align: 'end', width: pixel(mobile ? 76 : 110), renderCell: (h) => (h.days > 0 ? days(h.days) : <span className="vd-dim">{NOT_RATED}</span>) },
    { key: 'value', header: 'Ценность', sortable: true, align: 'end', width: pixel(130), sortValue: (h) => h.value ?? 0, renderCell: (h) => (h.value == null ? <span className="vd-dim">{valueName(null)}</span> : valueName(h.value)) },
    { key: 'confidence', header: 'Уверенность', sortable: true, align: 'end', width: pixel(150), sortValue: (h) => h.confidence ?? 0, renderCell: (h) => (h.confidence == null ? <span className="vd-dim">{confidenceName(null)}</span> : confidenceName(h.confidence)) },
    { key: 'by', header: 'Добавил', sortable: true, width: pixel(110), sortValue: (h) => store.authorOf(h.by)?.name || '', renderCell: (h) => (store.authorOf(h.by) ? store.authorOf(h.by).name.split(' ')[0] : <span className="vd-dim">—</span>) },
    { key: 'decision', header: 'Решение', sortable: true, sortValue: (h) => (h.verdict ? VERDICTS[h.verdict.decision].label : ''), width: pixel(mobile ? 120 : 190), renderCell: (h) => (h.verdict ? <Badge size="sm" variant={VERDICTS[h.verdict.decision].badge} label={VERDICTS[h.verdict.decision].label} /> : <span className="vd-dim">{PENDING}</span>) },
    { key: 'perDay', header: mobile ? 'Польза' : 'Польза в день', sortable: true, align: 'end', width: pixel(mobile ? 80 : 150), renderCell: (h) => <span className="vd-num vd-num--cell">{num(h.perDay, 1)}</span> },
  ];
  const columns = mobile ? all.filter((c) => ['name', 'decision', 'perDay'].includes(c.key)) : all;
  return (
    <Table
      caption="Гипотезы" data={data} columns={columns} density="spacious" hoverable
      sort={sort} onSortChange={(next) => setSort((prev) => next || { key: prev.key, direction: prev.direction === 'asc' ? 'desc' : 'asc' })}
      onRowClick={(h) => go(`/h/${h.id}`)}
      framed={false} inset emptyState={pendingOnly ? 'Все гипотезы решены' : 'Гипотез нет'} data-test-id="list"
    />
  );
}

export function Overview() {
  const store = useStore();
  const [scope, setScope] = useState('pending');
  const [adding, setAdding] = useState(false);
  const { toast } = useToast();
  const added = (id, name, unrated) => {
    setAdding(false);
    toast({ message: `Добавлено: ${name}`, status: 'success', ...(unrated ? { action: { label: 'Оценить', onClick: () => go(`/h/${id}`) } } : {}) });
  };
  const waiting = store.hyps.filter((h) => !h.verdict).length;
  return (
    <div className="vd-wrap vd-page vd-page--fill">
      <header className="vd-head"><h1 className="vd-h2">Гипотезы</h1></header>
      <Panel
        className="vd-panel--fill"
        start={<SegmentedControl label="Какие" showLabel={false} size="sm" className="vd-ctl" value={scope} onValueChange={setScope} showCounter options={[{ value: 'pending', label: 'Ждут решения', counter: waiting }, { value: 'all', label: 'Все', counter: store.hyps.length }]} />}
        end={<>
          {store.removed.length > 0 && <Button variant="ghost" size="sm" label={`Вернуть убранные (${store.removed.length})`} onClick={() => store.restoreHypotheses()} data-test-id="restore" />}
          <Button variant="secondary" size="sm" className="vd-ctl" label="Добавить" icon={<Icon name="Plus" size={20} />} onClick={() => setAdding(true)} data-test-id="add-hypothesis" />
        </>}
      >
        <HypothesisTable pendingOnly={scope === 'pending'} />
      </Panel>
      {adding && <AddDialog onClose={() => setAdding(false)} onAdded={added} />}
    </div>
  );
}
