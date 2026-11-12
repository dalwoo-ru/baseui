import { useState } from '../../../src/react.js';
import { Button } from '../../../src/components/Button.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Drawer } from '../../../src/components/Drawer.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { Table, proportional, pixel } from '../../../src/components/Table.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { go, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { categorize, plural } from './core.js';
import { AddDialog } from './add-dialog.jsx';

const VIEWS = [{ value: 'suggestions', label: 'Предложения' }, { value: 'all', label: 'Все запросы' }];
export const agoText = (n) => (n === 0 ? 'сегодня' : n === 1 ? 'вчера' : `${plural(n, 'день', 'дня', 'дней')} назад`);
const count = (n) => plural(n, 'запрос', 'запроса', 'запросов');

/** What the team does with a suggestion: add its requests to the hypothesis it belongs to, or start a new one. */
function useSuggestionActions() {
  const store = useStore();
  const { toast } = useToast();
  const [creating, setCreating] = useState(null);
  const target = (s) => (s.topic.hypothesis ? store.byId(s.topic.hypothesis) : null);
  const leave = () => { if (location.hash.startsWith('#/requests/')) go('/requests'); };
  const attach = (s) => {
    const h = target(s);
    store.attachRequests(s.requests.map((r) => r.id), h.id, { count: true });
    leave();
    toast({ message: `${h.name}: ещё ${count(s.requests.length)}`, status: 'success', action: { label: 'Открыть', onClick: () => go(`/h/${h.id}`) } });
  };
  const created = (id, name, unrated) => {
    store.attachRequests(creating.requests.map((r) => r.id), id);
    setCreating(null);
    leave();
    toast({ message: `Добавлено: ${name}`, status: 'success', action: { label: unrated ? 'Оценить' : 'Открыть', onClick: () => go(`/h/${id}`) } });
  };
  const dialog = creating && <AddDialog initial={{ name: creating.topic.title, requests: creating.requests.length }} onClose={() => setCreating(null)} onAdded={created} />;
  return { target, attach, create: setCreating, dialog };
}

function SuggestionsTable({ actions }) {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const all = [
    { key: 'title', header: 'Предложение', width: proportional(3, { minWidth: 150 }), renderCell: (s) => <span className="vd-row__name">{s.topic.title}</span> },
    { key: 'category', header: 'Категория', sortValue: (s) => s.topic.category, sortable: true, renderCell: (s) => <Badge size="sm" variant="secondary" label={s.topic.category} /> },
    { key: 'count', header: 'Запросов', sortable: true, align: 'end', sortValue: (s) => s.requests.length, width: pixel(mobile ? 80 : 110), renderCell: (s) => s.requests.length },
    { key: 'sources', header: 'Источники', renderCell: (s) => <span className="vd-dim">{s.sources.join(', ')}</span> },
    { key: 'act', header: '', align: 'end', width: pixel(mobile ? 120 : 210), renderCell: (s) => {
      const h = actions.target(s);
      return <span onClick={(e) => e.stopPropagation()} role="presentation"><Button variant="secondary" size="sm" label={h ? 'Добавить к гипотезе' : 'Создать гипотезу'} onClick={() => (h ? actions.attach(s) : actions.create(s))} /></span>;
    } },
  ];
  const columns = mobile ? all.filter((c) => ['title', 'count'].includes(c.key)) : all;
  return (
    <Table
      caption="Предложения" data={store.suggestions} columns={columns} rowKey={(s) => s.topic.id} hoverable
      defaultSort={{ key: 'count', direction: 'desc' }} manualSort={false}
      onRowClick={(s) => go(`/requests/${s.topic.id}`)}
      emptyState="Все запросы разобраны" data-test-id="suggestions"
    />
  );
}

function RequestsTable() {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const data = store.requests.map((r) => ({ ...r, topic: categorize(r.text).topic }));
  const category = (r) => (r.sorted ? <Badge size="sm" variant="secondary" label={r.topic.category} /> : <span className="vd-dim">Не разобрано</span>);
  const all = [
    { key: 'text', header: 'Запрос', width: proportional(4, { minWidth: 180 }), renderCell: (r) => r.text },
    { key: 'source', header: 'Источник', sortable: true, renderCell: (r) => <span className="vd-dim">{r.source}</span> },
    { key: 'ago', header: 'Когда', sortable: true, sortValue: (r) => -r.ago, renderCell: (r) => <span className="vd-dim">{agoText(r.ago)}</span> },
    { key: 'category', header: 'Категория', sortable: true, sortValue: (r) => (r.sorted ? r.topic.category : ''), renderCell: category },
    { key: 'hyp', header: 'Гипотеза', renderCell: (r) => (r.hypothesis && store.byId(r.hypothesis) ? store.byId(r.hypothesis).name : <span className="vd-dim">—</span>) },
  ];
  const columns = mobile ? [all[0], all[3]] : all;
  return <Table caption="Все запросы" data={data} columns={columns} defaultSort={{ key: 'ago', direction: 'desc' }} verticalAlign="top" data-test-id="requests" />;
}

/** One suggestion in full: what people wrote, where and when, and the two ways to use it. */
function SuggestionDrawer({ id, actions }) {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const s = store.suggestions.find((x) => x.topic.id === id);
  const close = () => go('/requests');
  if (!s) {
    return (
      <Drawer open onOpenChange={(o) => !o && close()} side={mobile ? 'bottom' : 'right'} title="Предложения нет">
        <Status status="neutral" title="Запросы уже разобраны" actionLabel="К запросам" onAction={close} />
      </Drawer>
    );
  }
  const h = actions.target(s);
  return (
    <Drawer
      open onOpenChange={(o) => !o && close()} side={mobile ? 'bottom' : 'right'}
      title={s.topic.title} subtitle={`${s.topic.category} · ${count(s.requests.length)}`}
      primaryAction={<Button variant="primary" label={h ? `Добавить к «${h.name}»` : 'Создать гипотезу'} onClick={() => (h ? actions.attach(s) : actions.create(s))} data-test-id="suggestion-primary" />}
      secondaryAction={h ? <Button variant="secondary" label="Создать новую гипотезу" onClick={() => actions.create(s)} /> : undefined}
    >
      <ul className="vd-quotes">
        {s.requests.map((r) => (
          <li key={r.id}>
            <p className="vd-text" data-user-content>{r.text}</p>
            <span className="vd-dim">{r.source} · {agoText(r.ago)}</span>
          </li>
        ))}
      </ul>
    </Drawer>
  );
}

export function Requests({ openId }) {
  const store = useStore();
  const [view, setView] = useState('suggestions');
  const [sorting, setSorting] = useState(false);
  const actions = useSuggestionActions();
  const fresh = store.requests.filter((r) => !r.sorted).length;
  const sortNew = () => { setSorting(true); setTimeout(() => { store.sortNew(); setSorting(false); }, 1200); };
  return (
    <div className="vd-wrap vd-page">
      <header className="vd-head">
        <h1 className="vd-h2">Запросы</h1>
        <div className="vd-tools">
          <SegmentedControl label="Вид" options={VIEWS} value={view} onValueChange={setView} size="sm" showLabel={false} />
          {fresh > 0 && <Button variant="secondary" size="sm" loading={sorting} icon={<Icon name="Stars01" size={20} />} label={`Разобрать новые (${fresh})`} onClick={sortNew} data-test-id="sort-new" />}
        </div>
      </header>
      {view === 'suggestions' ? <SuggestionsTable actions={actions} /> : <RequestsTable />}
      {openId && <SuggestionDrawer key={openId} id={openId} actions={actions} />}
      {actions.dialog}
    </div>
  );
}
