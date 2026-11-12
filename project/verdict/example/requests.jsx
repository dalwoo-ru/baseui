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
import { AddDialog } from './add-dialog.jsx';

export const agoText = (n) => (n === 0 ? 'сегодня' : n === 1 ? 'вчера' : `${plural(n, 'день', 'дня', 'дней')} назад`);
const count = (n) => plural(n, 'запрос', 'запроса', 'запросов');
const short = (t) => (t.length > 60 ? `${t.slice(0, 57).trim()}…` : t);

/** What the team does with requests: attach them to a hypothesis, start a hypothesis from them, or move one to another topic. */
function useRequestActions() {
  const store = useStore();
  const { toast } = useToast();
  const [creating, setCreating] = useState(null);
  const attach = (requests, hypothesisId) => {
    const h = store.byId(hypothesisId);
    store.attachRequests(requests.map((r) => r.id), h.id, { count: true });
    toast({ message: `${h.name}: ещё ${count(requests.length)}`, status: 'success', action: { label: 'Открыть', onClick: () => go(`/h/${h.id}`) } });
  };
  const create = (requests, name) => setCreating({ requests, name });
  const created = (id, name, unrated) => {
    store.attachRequests(creating.requests.map((r) => r.id), id);
    setCreating(null);
    toast({ message: `Добавлено: ${name}`, status: 'success', action: { label: unrated ? 'Оценить' : 'Открыть', onClick: () => go(`/h/${id}`) } });
  };
  const dialog = creating && <AddDialog initial={{ name: creating.name, requests: creating.requests.length }} onClose={() => setCreating(null)} onAdded={created} />;
  return { attach, create, dialog };
}

/** The hypotheses of the team as menu items, the one the topic fits first. */
function hypothesisOptions(store, topic) {
  const fit = topic?.hypothesis;
  const list = [...store.hyps].sort((a, b) => Number(b.id === fit) - Number(a.id === fit));
  return list.map((h) => ({ value: h.id, label: h.name, details: h.id === fit ? 'Подходит по теме' : undefined }));
}

/** The menu of one request: a hypothesis from it, an addition to one, another topic, or skip. */
function RowMenu({ r, actions }) {
  const store = useStore();
  const options = [
    { value: 'new', label: 'Создать гипотезу', icon: <Icon name="Plus" size={20} /> },
    { value: 'skip', label: 'Пропустить', icon: <Icon name="XClose" size={20} /> },
    { type: 'group', label: 'Добавить к гипотезе' },
    ...hypothesisOptions(store, r.topic).map((o) => ({ ...o, value: `h:${o.value}` })),
    { type: 'group', label: 'Перенести в тему' },
    ...[...TOPICS, OTHER].filter((t) => t.id !== r.topic.id).map((t) => ({ value: `t:${t.id}`, label: t.id === 'other' ? 'Без темы' : t.title })),
  ];
  const pick = (v) => {
    if (v === 'new') actions.create([r], short(r.topic.id === 'other' ? r.text : r.topic.title));
    else if (v === 'skip') store.dismissRequests([r.id]);
    else if (v.startsWith('h:')) actions.attach([r], v.slice(2));
    else store.moveRequest(r.id, v.slice(2));
  };
  return <Dropdown label="Действия с запросом" size="sm" selectable={false} options={options} onValueChange={pick} trigger={<IconButton variant="ghost" size="sm" label="Действия с запросом" icon={<Icon name="DotsHorizontal" size={20} />} />} />;
}

/** One topic: what it is, the one thing to do with its new requests, and the requests themselves. */
function TopicDetail({ group, actions, inDrawer = false }) {
  const store = useStore();
  const { topic, open } = group;
  const fit = topic.hypothesis ? store.byId(topic.hypothesis) : null;
  const real = topic.id !== 'other';
  const more = [
    ...(fit ? [{ value: 'new', label: 'Создать гипотезу', icon: <Icon name="Plus" size={20} /> }] : []),
    { type: 'group', label: fit ? 'Добавить к другой гипотезе' : 'Добавить к гипотезе' },
    ...hypothesisOptions(store, topic).filter((o) => o.value !== fit?.id).map((o) => ({ ...o, value: `h:${o.value}` })),
    { type: 'divider' },
    { value: 'skip', label: 'Пропустить всё', icon: <Icon name="XClose" size={20} /> },
  ];
  const pick = (v) => {
    if (v === 'new') actions.create(open, topic.title);
    else if (v === 'skip') store.dismissRequests(open.map((r) => r.id));
    else actions.attach(open, v.slice(2));
  };
  return (
    <section className="vd-topic" data-test-id={`topic-${topic.id}`} aria-label={topic.title}>
      <header className="vd-topic__head">
        <div className="vd-topic__title">
          {!inDrawer && <h2 className="vd-h3">{topic.title}</h2>}
          <span className="vd-dim">{real ? `${topic.category} · ` : ''}{count(open.length)}{fit ? ` · ${fit.name} ${fit.requests ?? 0} → ${(fit.requests ?? 0) + open.length}` : ''}</span>
        </div>
        <div className="vd-topic__act">
          {real && (fit
            ? <Button variant="primary" size="sm" label={inDrawer ? 'Добавить к гипотезе' : `Добавить к «${fit.name}»`} onClick={() => actions.attach(open, fit.id)} data-test-id="topic-primary" />
            : <Button variant="primary" size="sm" label="Создать гипотезу" onClick={() => actions.create(open, topic.title)} data-test-id="topic-primary" />)}
          {real && <Dropdown label="Ещё" size="sm" selectable={false} options={more} onValueChange={pick} trigger={<IconButton variant="secondary" size="sm" label="Ещё" icon={<Icon name="DotsHorizontal" size={20} />} data-test-id="topic-more" />} />}
        </div>
      </header>
      <ul className="vd-reqs">
        {open.map((r) => (
          <li key={r.id} data-test-id={`request-${r.id}`}>
            <div>
              <p className="vd-text" data-user-content>{r.text}</p>
              <span className="vd-dim">{r.source} · {agoText(r.ago)}</span>
            </div>
            <RowMenu r={r} actions={actions} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Every request in one table, new or done: where it came from, what it is about, what was done with it, and the way to act on it or take it back. */
function AllTable({ actions }) {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const status = (r) => (r.dismissed ? 'Пропущено' : r.hypothesis ? store.byId(r.hypothesis)?.name || '—' : 'Новый');
  const all = [
    { key: 'text', header: 'Запрос', width: proportional(4, { minWidth: 180 }), renderCell: (r) => <span data-user-content>{r.text}</span> },
    { key: 'source', header: 'Источник', sortable: true, renderCell: (r) => <span className="vd-dim">{r.source}</span> },
    { key: 'ago', header: 'Когда', sortable: true, sortValue: (r) => -r.ago, renderCell: (r) => <span className="vd-dim">{agoText(r.ago)}</span> },
    { key: 'topic', header: 'Тема', sortable: true, sortValue: (r) => r.topic.title, renderCell: (r) => <span className="vd-dim">{r.topic.id === 'other' ? 'Без темы' : r.topic.title}</span> },
    { key: 'status', header: 'Статус', sortable: true, sortValue: status, renderCell: (r) => (r.hypothesis || r.dismissed ? status(r) : <span className="vd-dim">Новый</span>) },
    { key: 'act', header: '', align: 'end', width: pixel(mobile ? 110 : 130), renderCell: (r) => (r.hypothesis || r.dismissed
      ? <Button variant="ghost" size="sm" label="Вернуть" onClick={() => store.restoreRequests([r.id])} data-test-id={`restore-${r.id}`} />
      : <RowMenu r={r} actions={actions} />) },
  ];
  const columns = mobile ? all.filter((c) => c.key === 'text' || c.key === 'act') : all;
  return <Table caption="Все запросы" data={store.requests} columns={columns} defaultSort={{ key: 'ago', direction: 'desc' }} verticalAlign="top" data-test-id="all" />;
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

/** The inbox of requests: the topics on the left, the selected topic with its requests on the right; what is done leaves for the list of all. */
export function Requests() {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const [tab, setTab] = useState('topics');
  const [picked, setPicked] = useState(null);
  const [sources, setSources] = useState(false);
  const actions = useRequestActions();
  const fresh = store.requests.filter((r) => !r.hypothesis && !r.dismissed);
  const groups = [...TOPICS, OTHER]
    .map((topic) => ({ topic, open: fresh.filter((r) => r.topic.id === topic.id) }))
    .filter((g) => g.open.length)
    .sort((a, b) => Number(a.topic.id === 'other') - Number(b.topic.id === 'other') || b.open.length - a.open.length);
  const selected = groups.find((g) => g.topic.id === picked) || (mobile ? null : groups[0]) || null;
  // a topic that has no new requests left is not picked any more, so it does not open again when it comes back
  useEffect(() => { if (picked && !groups.some((g) => g.topic.id === picked)) setPicked(null); }, [picked, groups.length]);
  const hint = (g) => {
    const fit = g.topic.hypothesis ? store.byId(g.topic.hypothesis) : null;
    return fit ? `К гипотезе «${fit.name}»` : g.topic.id === 'other' ? 'Нужна тема' : 'Новая гипотеза';
  };
  return (
    <div className="vd-wrap vd-page">
      <header className="vd-head">
        <h1 className="vd-h2">Запросы</h1>
        <div className="vd-tools">
          <SegmentedControl label="Вид" showLabel={false} size="sm" value={tab} onValueChange={setTab} options={[{ value: 'topics', label: 'По темам' }, { value: 'all', label: 'Все' }]} />
          <Button variant="secondary" size="sm" label={`Источники (${store.sources.filter((x) => x.on).length})`} icon={<Icon name="Link01" size={20} />} onClick={() => setSources(true)} data-test-id="sources-open" />
        </div>
      </header>
      {tab === 'all' ? <AllTable actions={actions} /> : groups.length === 0 ? (
        <Status status="neutral" title="Новых запросов нет" actionLabel="Все запросы" onAction={() => setTab('all')} />
      ) : (
        <div className="vd-inbox">
          <List title="Темы" size="md" spacing="md">
            {groups.map((g) => (
              <ListItem key={g.topic.id} current={selected?.topic.id === g.topic.id} subtitle={hint(g)} details={g.open.length} onClick={() => setPicked(g.topic.id)} data-test-id={`group-${g.topic.id}`}>{g.topic.title}</ListItem>
            ))}
          </List>
          {!mobile && selected && <TopicDetail group={selected} actions={actions} />}
        </div>
      )}
      {mobile && tab === 'topics' && selected && (
        <Drawer open onOpenChange={(o) => !o && setPicked(null)} side="bottom" title={selected.topic.title}>
          <TopicDetail group={selected} actions={actions} inDrawer />
        </Drawer>
      )}
      {sources && <SourcesDrawer onClose={() => setSources(false)} />}
      {actions.dialog}
    </div>
  );
}
