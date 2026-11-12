import { useState, useEffect } from '../../../src/react.js';
import { Button, IconButton } from '../../../src/components/Button.jsx';
import { Drawer } from '../../../src/components/Drawer.jsx';
import { Badge } from '../../../src/components/Badge.jsx';
import { Dropdown } from '../../../src/components/Dropdown.jsx';
import { Status } from '../../../src/components/Status.jsx';
import { Table, proportional, pixel } from '../../../src/components/Table.jsx';
import { List, ListItem } from '../../../src/components/List.jsx';
import { SegmentedControl } from '../../../src/components/SegmentedControl.jsx';
import { SearchInput } from '../../../src/components/SearchInput.jsx';
import { Switch } from '../../../src/components/Switch.jsx';
import { Icon } from '../../../src/components/Icon.jsx';
import { useToast } from '../../../src/components/Toast.jsx';
import { go, useMedia } from './util.js';
import { useStore } from './store.jsx';
import { TOPICS, OTHER, plural, groupRequests } from './core.js';
import { LinkDialog } from './link-dialog.jsx';
import { Emoji } from './emoji.jsx';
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

/** The rest for a request: for a new one another topic or skip, for one that is attached or skipped the way back. */
function RowMenu({ r }) {
  const store = useStore();
  const back = r.hypothesis ? 'Отвязать от гипотезы' : 'Вернуть в новые';
  const options = r.hypothesis || r.dismissed
    ? [{ value: 'back', label: back, icon: <Icon name={r.hypothesis ? 'Link01' : 'FlipBackward'} size={20} /> }]
    : [
      { value: 'skip', label: 'Пропустить', icon: <Icon name="XClose" size={20} /> },
      { type: 'group', label: 'Перенести в тему' },
      ...[...TOPICS, OTHER].filter((t) => t.id !== r.topic.id).map((t) => ({ value: `t:${t.id}`, label: t.id === 'other' ? 'Без темы' : t.title })),
    ];
  const pick = (v) => (v === 'back' ? store.restoreRequests([r.id]) : v === 'skip' ? store.dismissRequests([r.id]) : store.moveRequest(r.id, v.slice(2)));
  return <Dropdown label="Ещё про запрос" size="sm" selectable={false} options={options} onValueChange={pick} trigger={<IconButton variant="ghost" size="sm" label="Ещё про запрос" icon={<Icon name="DotsHorizontal" size={20} />} data-test-id={`request-menu-${r.id}`} />} />;
}

/** What happened to a request: new, added to a hypothesis, or skipped. */
const statusOf = (store, r) => (r.dismissed ? 'Пропущено' : r.hypothesis ? store.byId(r.hypothesis)?.name || '—' : 'Новый');
const handled = (r) => !!(r.hypothesis || r.dismissed);

/** The action of a request: "attach" and the rest for a new one (as an icon with `compact`), the way back for one that is done. */
function RequestAction({ r, actions, compact = false }) {
  const store = useStore();
  const name = r.topic.id === 'other' ? short(r.text) : r.topic.title;
  if (handled(r)) return <RowMenu r={r} />;
  return (
    <span className="vd-req-act">
      {compact
        ? <IconButton variant="ghost" size="sm" label="Прикрепить" icon={<Icon name="Paperclip" size={20} />} onClick={() => actions.link([r], r.topic, name)} data-test-id="request-link" />
        : <Button variant="secondary" size="sm" label="Прикрепить" onClick={() => actions.link([r], r.topic, name)} data-test-id="request-link" />}
      <RowMenu r={r} />
    </span>
  );
}

/** The paperclip of a group of a hypothesis, in the secondary color. */
const Clip = () => <span className="vd-dim vd-clip" title="Прикреплено к гипотезе"><Icon name="Paperclip" size={20} /></span>;

/** One group: its title, what to do with it, and its requests, the new ones marked. A group of a hypothesis is named like the hypothesis and opens it. */
function TopicDetail({ group, actions, inDrawer = false }) {
  const store = useStore();
  const { open, all } = group;
  const isHyp = group.kind === 'hypothesis';
  const mixed = all.some(handled);
  const more = [{ value: 'skip', label: 'Пропустить всё', icon: <Icon name="XClose" size={20} /> }];
  const pick = () => store.dismissRequests(open.map((r) => r.id));
  const todo = group.id !== 'other' && open.length > 0;
  return (
    <section className="vd-topic" data-test-id={`topic-${group.id}`} aria-label={group.title}>
      <header className="vd-topic__head">
        <div className="vd-topic__title">
          {!inDrawer && <h2 className="vd-h3 vd-topic__h"><span><Emoji value={group.emoji} />{group.title}</span>{isHyp && <Clip />}</h2>}
        </div>
        {(isHyp || todo) && (
          <div className="vd-topic__act">
            {isHyp
              ? <Button variant="secondary" size="sm" label="Гипотеза" onClick={() => go(`/h/${group.fit}`)} data-test-id="topic-hypothesis" />
              : <Button variant="primary" size="sm" label="Прикрепить" icon={<Icon name="Paperclip" size={20} />} onClick={() => actions.link(open, { hypothesis: group.fit }, group.title)} data-test-id="topic-primary" />}
            {todo && <Dropdown label="Ещё" size="sm" selectable={false} options={more} onValueChange={pick} trigger={<IconButton variant="secondary" size="sm" label="Ещё" icon={<Icon name="DotsHorizontal" size={20} />} data-test-id="topic-more" />} />}
          </div>
        )}
      </header>
      <ul className="vd-reqs">
        {all.map((r) => (
          <li key={r.id} data-test-id={`request-${r.id}`}>
            <div>
              <p className="vd-text" data-user-content>{r.text}</p>
              <span className="vd-dim vd-reqs__meta">{mixed && !handled(r) && <Badge size="sm" variant="accent" label="Новый" />}{r.source} · {agoText(r.ago)}{handled(r) ? ` · ${statusOf(store, r)}` : ''}</span>
            </div>
            <RequestAction r={r} actions={actions} compact />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The requests as a list: when, what, where from, which topic (the hypothesis, with the paperclip, when it is attached), and the action. */
function RequestsList({ data, actions }) {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const topicOf = (r) => {
    const hyp = r.hypothesis && store.byId(r.hypothesis);
    if (hyp) return <span className="vd-topic__h"><span><Emoji value={hyp.emoji} />{hyp.name}</span><Clip /></span>;
    if (r.dismissed) return 'Пропущено';
    return r.topic.id === 'other' ? 'Без темы' : <><Emoji value={r.topic.emoji} />{r.topic.title}</>;
  };
  const topicKey = (r) => (r.hypothesis && store.byId(r.hypothesis)?.name) || (r.dismissed ? 'я' : r.topic.title);
  const all = [
    { key: 'ago', header: 'Когда', sortable: true, sortValue: (r) => -r.ago, width: pixel(130), renderCell: (r) => agoText(r.ago) },
    { key: 'text', header: 'Запрос', width: proportional(5, { minWidth: 220 }), renderCell: (r) => <span data-user-content>{r.text}</span> },
    { key: 'source', header: 'Источник', sortable: true, width: pixel(170), renderCell: (r) => r.source },
    { key: 'topic', header: 'Тема', sortable: true, sortValue: topicKey, width: proportional(3, { minWidth: 180 }), renderCell: topicOf },
    { key: 'act', header: '', align: 'end', width: pixel(mobile ? 110 : 120), renderCell: (r) => <RequestAction r={r} actions={actions} compact /> },
  ];
  const columns = mobile ? all.filter((c) => c.key === 'text' || c.key === 'act') : all;
  return <Table caption="Запросы" data={data} columns={columns} framed={false} inset defaultSort={{ key: 'ago', direction: 'desc' }} verticalAlign="top" density="spacious" emptyState="Запросов нет" data-test-id="list" />;
}

/** Where the requests come from: each source can be turned on or off. Only the owner of the team changes them. */
function SourcesDrawer({ onClose }) {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const owner = store.can('sources');
  return (
    <Drawer open onOpenChange={(o) => !o && onClose()} side={mobile ? 'bottom' : 'right'} title="Источники">
      <ul className="vd-sources" data-test-id="sources">
        {store.sources.map((x) => (
          <li key={x.name}><Switch label={x.name} checked={x.on} disabled={!owner} onCheckedChange={() => store.toggleSource(x.name)} /></li>
        ))}
      </ul>
      {!owner && <p className="vd-note">Источники настраивает владелец команды</p>}
    </Drawer>
  );
}

/** The requests: new ones to sort, or all; by topic or as a list. The frame, the bar and the place of everything are the same in the four cases. */
export function Requests() {
  const store = useStore();
  const mobile = useMedia('(max-width: 767px)');
  const [view, setView] = useState('topics');
  const [scope, setScope] = useState('all');
  const [picked, setPicked] = useState(null);
  const [sources, setSources] = useState(false);
  const [query, setQuery] = useState('');
  const actions = useRequestActions();
  const found = (t) => String(t).toLowerCase().includes(query.trim().toLowerCase());
  // two sets: all the requests, and the ones that no hypothesis has (not skipped)
  const free = (r) => !r.hypothesis && !r.dismissed;
  const pool = (scope === 'free' ? store.requests.filter(free) : store.requests);
  const freeCount = store.requests.filter(free).length;
  // in the topics the search looks at the titles of the topics, in the list at the requests: their text, source and topic
  const groups = groupRequests(pool, (id) => store.byId(id)?.name || null, (id) => store.byId(id)?.emoji || '').filter((g) => !query.trim() || found(g.title));
  const shown = view === 'list' ? pool.filter((r) => !query.trim() || found(r.text) || found(r.source) || found(r.topic.title)) : pool;
  // the list of topics in three blocks, told apart by dividers only: the topics with no hypothesis, the requests with no topic, the topics with a hypothesis
  const blocks = [groups.filter((g) => g.kind === 'topic' && g.id !== 'other'), groups.filter((g) => g.id === 'other'), groups.filter((g) => g.kind === 'hypothesis')].filter((b) => b.length > 0);
  const ordered = blocks.flat();
  const selected = ordered.find((g) => g.id === picked) || (mobile ? null : ordered[0]) || null;
  // a group that is gone from the list is not picked any more, so it does not open again when it comes back
  useEffect(() => { if (picked && !groups.some((g) => g.id === picked)) setPicked(null); }, [picked, groups.length]);
  const bar = {
    start: (
      <>
        <SegmentedControl label="Вид" showLabel={false} size="sm" className="vd-ctl" value={view} onValueChange={(v) => { setView(v); setQuery(''); }} options={[{ value: 'topics', label: 'По темам' }, { value: 'list', label: 'Списком' }]} />
        <SegmentedControl label="Какие" showLabel={false} size="sm" className="vd-ctl" value={scope} onValueChange={setScope} showCounter options={[{ value: 'all', label: 'Все', counter: store.requests.length }, { value: 'free', label: 'Без гипотезы', counter: freeCount }]} />
        <Button variant="secondary" size="sm" look="toggle" className="vd-ctl" label="Источники" icon={<Icon name="Link01" size={20} />} onClick={() => setSources(true)} data-test-id="sources-open" />
      </>
    ),
    end: <SearchInput label={view === 'list' ? 'Поиск по запросам' : 'Поиск по темам'} placeholder={view === 'list' ? 'Поиск по запросам' : 'Поиск по темам'} labelPlacement="none" size="sm" textSize={14} className="vd-ctl" value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery('')} data-test-id="search" />,
  };
  return (
    <div className="vd-wrap vd-page vd-page--fill">
      <header className="vd-head"><h1 className="vd-h2">Запросы</h1></header>
      <Panel className="vd-panel--fill" split={view === 'topics' && pool.length > 0 && groups.length > 0} {...bar}>
        {pool.length === 0 ? (
          <Status status="neutral" title="Новых запросов нет" actionLabel="Все запросы" onAction={() => setScope('all')} />
        ) : (view === 'list' ? shown.length === 0 : groups.length === 0) ? (
          <Status status="neutral" title="Ничего не найдено" actionLabel="Сбросить поиск" onAction={() => setQuery('')} />
        ) : view === 'list' ? (
          <RequestsList data={shown} actions={actions} />
        ) : (
          <div className="vd-inbox">
            <div className="vd-island vd-inbox__list">
              {blocks.map((block, i) => (
                <List key={block[0].id} size="md" spacing="md" divider={i < blocks.length - 1} aria-label="Темы">
                  {block.map((g) => (
                    <ListItem
                      key={g.id} current={selected?.id === g.id} onClick={() => { setPicked(g.id); store.markRead(g.all.filter((x) => !x.read).map((x) => x.id)); }} data-test-id={`group-${g.id}`}
                      details={<span className="vd-det">{g.kind === 'hypothesis' && <Clip />}<Badge size="sm" variant={g.unread > 0 ? 'critical' : 'secondary'} type="counter" label={g.unread > 0 ? g.unread : g.all.length} /></span>}
                    ><Emoji value={g.emoji} />{g.title}</ListItem>
                  ))}
                </List>
              ))}
            </div>
            {!mobile && selected && <div className="vd-island vd-inbox__detail"><TopicDetail group={selected} actions={actions} /></div>}
          </div>
        )}
      </Panel>
      {mobile && view === 'topics' && selected && (
        <Drawer open onOpenChange={(o) => !o && setPicked(null)} side="bottom" title={<span className="vd-topic__h"><span><Emoji value={selected.emoji} />{selected.title}</span>{selected.kind === 'hypothesis' && <Clip />}</span>}>
          <TopicDetail group={selected} actions={actions} inDrawer />
        </Drawer>
      )}
      {sources && <SourcesDrawer onClose={() => setSources(false)} />}
      {actions.dialog}
    </div>
  );
}
