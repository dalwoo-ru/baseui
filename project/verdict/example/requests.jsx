import { useState, useEffect } from '../../../src/react.js';
import { Button, IconButton } from '../../../src/components/Button.jsx';
import { Drawer } from '../../../src/components/Drawer.jsx';
import { Dropdown } from '../../../src/components/Dropdown.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { Table, proportional, pixel } from '../../../src/components/Table.jsx';
import { List, ListItem } from '../../../src/components/List.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { Switch } from '../../../src/components/Switch.jsx';
import { SelectInput } from '../../../src/components/SelectInput.jsx';
import { TextInput } from '../../../src/components/TextInput.jsx';
import { Form } from '../../../src/components/Form.jsx';
import { Stack } from '../../../src/components/Layout.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { go, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { TOPICS, OTHER, plural } from './core.js';
import { SOURCE_KINDS } from './data.js';
import { LinkDialog } from './link-dialog.jsx';
import { Panel } from './panel.jsx';

export const agoText = (n) => (n === 0 ? 'сегодня' : n === 1 ? 'вчера' : `${plural(n, 'день', 'дня', 'дней')} назад`);
const count = (n) => plural(n, 'запрос', 'запроса', 'запросов');
const short = (t) => (t.length > 60 ? `${t.slice(0, 57).trim()}…` : t);

/** What the team does with requests: one button, "to a hypothesis", opens the dialog; a request can also be moved to another topic or skipped. */
function useRequestActions() {
  const store = useStore();
  const { toast } = useToast();
  const [linking, setLinking] = useState(null);
  const link = (requests, topic, name) => setLinking({ requests, topic, name });
  const done = ({ id, name, attached, unrated }) => {
    const n = linking.requests.length;
    setLinking(null);
    toast({ message: attached ? `${name}: ещё ${count(n)}` : `Добавлено: ${name}`, status: 'success', action: { label: !attached && unrated ? 'Оценить' : 'Открыть', onClick: () => go(`/h/${id}`) } });
  };
  const dialog = linking && <LinkDialog requests={linking.requests} topic={linking.topic} name={linking.name} onClose={() => setLinking(null)} onDone={done} />;
  return { link, dialog };
}

/** The rest for a request: another topic, or skip. */
function RowMenu({ r }) {
  const store = useStore();
  const options = [
    { value: 'skip', label: 'Пропустить', icon: <Icon name="XClose" size={20} /> },
    { type: 'group', label: 'Перенести в тему' },
    ...[...TOPICS, OTHER].filter((t) => t.id !== r.topic.id).map((t) => ({ value: `t:${t.id}`, label: t.id === 'other' ? 'Без темы' : t.title })),
  ];
  const pick = (v) => (v === 'skip' ? store.dismissRequests([r.id]) : store.moveRequest(r.id, v.slice(2)));
  return <Dropdown label="Ещё про запрос" size="sm" selectable={false} options={options} onValueChange={pick} trigger={<IconButton variant="ghost" size="sm" label="Ещё про запрос" icon={<Icon name="DotsHorizontal" size={20} />} />} />;
}

/** What happened to a request: new, added to a hypothesis, or skipped. */
const statusOf = (store, r) => (r.dismissed ? 'Пропущено' : r.hypothesis ? store.byId(r.hypothesis)?.name || '—' : 'Новый');
const handled = (r) => !!(r.hypothesis || r.dismissed);

/** The action of a request: "to a hypothesis" and the rest for a new one, the way back for one that is done. */
function RequestAction({ r, actions }) {
  const store = useStore();
  return handled(r)
    ? <Button variant="ghost" size="sm" label="Вернуть" onClick={() => store.restoreRequests([r.id])} data-test-id={`restore-${r.id}`} />
    : (
      <span className="vd-req-act">
        <Button variant="secondary" size="sm" label="К гипотезе" onClick={() => actions.link([r], r.topic, r.topic.id === 'other' ? short(r.text) : r.topic.title)} data-test-id="request-link" />
        <RowMenu r={r} />
      </span>
    );
}

/** One topic: what it is, the one thing to do with its new requests, and the requests of the topic. */
function TopicDetail({ group, actions, inDrawer = false }) {
  const store = useStore();
  const { topic, open, all } = group;
  const fit = topic.hypothesis ? store.byId(topic.hypothesis) : null;
  const real = topic.id !== 'other';
  const more = [{ value: 'skip', label: 'Пропустить всё', icon: <Icon name="XClose" size={20} /> }];
  const pick = () => store.dismissRequests(open.map((r) => r.id));
  const todo = real && open.length > 0;
  return (
    <section className="vd-topic" data-test-id={`topic-${topic.id}`} aria-label={topic.title}>
      <header className="vd-topic__head">
        <div className="vd-topic__title">
          {!inDrawer && <h2 className="vd-h3">{topic.title}</h2>}
          <span className="vd-dim">{real ? `${topic.category} · ` : ''}{count(all.length)}{open.length !== all.length ? `, новых ${open.length}` : ''}{fit && open.length ? ` · ${fit.name} ${fit.requests ?? 0} → ${(fit.requests ?? 0) + open.length}` : ''}</span>
        </div>
        {todo && (
          <div className="vd-topic__act">
            <Button variant="primary" size="sm" label="К гипотезе" onClick={() => actions.link(open, topic, topic.title)} data-test-id="topic-primary" />
            <Dropdown label="Ещё" size="sm" selectable={false} options={more} onValueChange={pick} trigger={<IconButton variant="secondary" size="sm" label="Ещё" icon={<Icon name="DotsHorizontal" size={20} />} data-test-id="topic-more" />} />
          </div>
        )}
      </header>
      <ul className="vd-reqs">
        {all.map((r) => (
          <li key={r.id} data-test-id={`request-${r.id}`}>
            <div>
              <p className="vd-text" data-user-content>{r.text}</p>
              <span className="vd-dim">{r.source} · {agoText(r.ago)}{handled(r) ? ` · ${statusOf(store, r)}` : ''}</span>
            </div>
            <RequestAction r={r} actions={actions} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The requests as a list: where from, when, what about, what was done, and the action. */
function RequestsList({ data, actions }) {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const all = [
    { key: 'text', header: 'Запрос', width: proportional(4, { minWidth: 180 }), renderCell: (r) => <span data-user-content>{r.text}</span> },
    { key: 'source', header: 'Источник', sortable: true, renderCell: (r) => <span className="vd-dim">{r.source}</span> },
    { key: 'ago', header: 'Когда', sortable: true, sortValue: (r) => -r.ago, renderCell: (r) => <span className="vd-dim">{agoText(r.ago)}</span> },
    { key: 'topic', header: 'Тема', sortable: true, sortValue: (r) => r.topic.title, renderCell: (r) => <span className="vd-dim">{r.topic.id === 'other' ? 'Без темы' : r.topic.title}</span> },
    { key: 'status', header: 'Статус', sortable: true, sortValue: (r) => statusOf(store, r), renderCell: (r) => (handled(r) ? statusOf(store, r) : <span className="vd-dim">Новый</span>) },
    { key: 'act', header: '', align: 'end', width: pixel(mobile ? 110 : 130), renderCell: (r) => <RequestAction r={r} actions={actions} /> },
  ];
  const columns = mobile ? all.filter((c) => c.key === 'text' || c.key === 'act') : all;
  return <Table caption="Запросы" data={data} columns={columns} framed={false} defaultSort={{ key: 'ago', direction: 'desc' }} verticalAlign="top" emptyState="Запросов нет" data-test-id="list" />;
}

/** Where the requests come from: each source can be on or off, and the team can add its own. Only the owner of the team changes them. */
function SourcesDrawer({ onClose }) {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const [name, setName] = useState('');
  const [kind, setKind] = useState(SOURCE_KINDS[0]);
  const owner = store.can('sources');
  const taken = (v) => store.sources.some((x) => x.name.toLowerCase() === v.trim().toLowerCase());
  const add = () => { store.addSource({ name: name.trim(), kind }); setName(''); };
  return (
    <Drawer open onOpenChange={(o) => !o && onClose()} side={mobile ? 'bottom' : 'right'} title="Источники" subtitle={store.team.name}>
      <Stack relation="group">
        <ul className="vd-sources" data-test-id="sources">
          {store.sources.map((x) => (
            <li key={x.name}>
              <Switch label={x.name} checked={x.on} disabled={!owner} onCheckedChange={() => store.toggleSource(x.name)} />
              <span className="vd-dim">{x.kind} · {count(store.sourceCounts[x.name] || 0)}</span>
            </li>
          ))}
        </ul>
        {owner ? (
          <Form onSubmit={add} data-test-id="source-form">
            <TextInput label="Свой источник" value={name} onChange={(e) => setName(e.target.value)} validate={(v) => (!v.trim() ? 'Назовите источник' : taken(v) ? 'Такой источник уже есть' : null)} data-test-id="source-name" />
            <SelectInput label="Тип" options={SOURCE_KINDS.map((k) => ({ value: k, label: k }))} value={kind} onValueChange={setKind} />
            <Button variant="primary" size="lg" type="submit" label="Добавить источник" icon={<Icon name="Plus" size={20} />} data-test-id="source-add" />
          </Form>
        ) : <p className="vd-note">Источники настраивает владелец команды</p>}
      </Stack>
    </Drawer>
  );
}

/** The requests: new ones to sort, or all; by topic or as a list. The frame, the bar and the place of everything are the same in the four cases. */
export function Requests() {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const [scope, setScope] = useState('new');
  const [view, setView] = useState('topics');
  const [picked, setPicked] = useState(null);
  const [sources, setSources] = useState(false);
  const actions = useRequestActions();
  const pool = scope === 'new' ? store.requests.filter((r) => !handled(r)) : store.requests;
  const newCount = store.requests.filter((r) => !handled(r)).length;
  const groups = [...TOPICS, OTHER]
    .map((topic) => ({ topic, all: pool.filter((r) => r.topic.id === topic.id), open: pool.filter((r) => r.topic.id === topic.id && !handled(r)) }))
    .filter((g) => g.all.length)
    .sort((a, b) => Number(a.topic.id === 'other') - Number(b.topic.id === 'other') || b.open.length - a.open.length || b.all.length - a.all.length);
  const selected = groups.find((g) => g.topic.id === picked) || (mobile ? null : groups[0]) || null;
  // a topic that is gone from the list is not picked any more, so it does not open again when it comes back
  useEffect(() => { if (picked && !groups.some((g) => g.topic.id === picked)) setPicked(null); }, [picked, groups.length]);
  const hint = (g) => {
    const fit = g.topic.hypothesis ? store.byId(g.topic.hypothesis) : null;
    if (!g.open.length) return 'Всё обработано';
    return fit ? `К гипотезе «${fit.name}»` : g.topic.id === 'other' ? 'Нужна тема' : 'Новая гипотеза';
  };
  const bar = {
    start: (
      <>
        <SegmentedControl label="Какие" showLabel={false} size="sm" value={scope} onValueChange={setScope} showCounter options={[{ value: 'new', label: 'Новые', counter: newCount }, { value: 'all', label: 'Все', counter: store.requests.length }]} />
        <SegmentedControl label="Вид" showLabel={false} size="sm" value={view} onValueChange={setView} options={[{ value: 'topics', label: 'По темам' }, { value: 'list', label: 'Списком' }]} />
      </>
    ),
    end: <Button variant="secondary" size="sm" label={`Источники (${store.sources.filter((x) => x.on).length})`} icon={<Icon name="Link01" size={20} />} onClick={() => setSources(true)} data-test-id="sources-open" />,
  };
  return (
    <div className="vd-wrap vd-page vd-page--fill">
      <header className="vd-head"><h1 className="vd-h2">Запросы</h1></header>
      <Panel className="vd-panel--fill" {...bar}>
        {pool.length === 0 ? (
          <Status status="neutral" title="Новых запросов нет" actionLabel="Все запросы" onAction={() => setScope('all')} />
        ) : view === 'list' ? (
          <RequestsList data={pool} actions={actions} />
        ) : (
          <div className="vd-inbox">
            <List title="Темы" size="md" spacing="md" className="vd-inbox__list">
              {groups.map((g) => (
                <ListItem key={g.topic.id} current={selected?.topic.id === g.topic.id} subtitle={hint(g)} details={g.all.length} onClick={() => setPicked(g.topic.id)} data-test-id={`group-${g.topic.id}`}>{g.topic.title}</ListItem>
              ))}
            </List>
            {!mobile && selected && <div className="vd-inbox__detail"><TopicDetail group={selected} actions={actions} /></div>}
          </div>
        )}
      </Panel>
      {mobile && view === 'topics' && selected && (
        <Drawer open onOpenChange={(o) => !o && setPicked(null)} side="bottom" title={selected.topic.title}>
          <TopicDetail group={selected} actions={actions} inDrawer />
        </Drawer>
      )}
      {sources && <SourcesDrawer onClose={() => setSources(false)} />}
      {actions.dialog}
    </div>
  );
}
